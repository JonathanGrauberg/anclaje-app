"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { appUrl, contactEmail, sendEmailQuietly } from "@/lib/email";
import {
  FORUM_LIMITS,
  forumAuthor,
  forumAuthorName,
  getForumViewer,
  seesColleagues,
  threadSlug,
} from "@/lib/forum";
import { storage } from "@/lib/storage";
import { adminForAction } from "@/lib/session";
import {
  forumModerationSchema,
  forumReplySchema,
  forumReportSchema,
  forumThreadSchema,
  type ForumReplyInput,
  type ForumThreadInput,
} from "@/lib/validation/forum";
import { fail, firstIssue, ok, safe } from "./result";

// Foro público de la Comunidad. Se publica al instante; el admin puede ocultar hilos o respuestas.

const DAY = 24 * 60 * 60_000;

/** Quien publica: cuenta profesional (con o sin plan), no bloqueada. */
async function authorForAction() {
  const a = await forumAuthor();
  if (!a) throw new Error("No autorizado");
  return a;
}

/** Los PDF tienen que ser de quien publica y estar sueltos (no usados en otra publicación). */
async function looseAttachments(professionalId: string, ids: string[] | undefined) {
  const unique = [...new Set(ids ?? [])];
  if (!unique.length) return [];
  const found = await prisma.forumAttachment.findMany({
    where: { id: { in: unique }, uploaderId: professionalId, threadId: null, replyId: null },
    select: { id: true },
  });
  return found.length === unique.length ? unique : null;
}

/** Borra del almacenamiento los PDF de algo que se eliminó (después de responder). */
function dropFiles(keys: string[]) {
  if (!keys.length) return;
  after(async () => {
    for (const k of keys)
      await storage()
        .delete(k)
        .catch(() => {});
  });
}

/** Las reglas se aceptan una vez; queda registrado cuándo. */
async function ensureRules(professionalId: string, rulesAt: Date | null, accepted?: boolean) {
  if (rulesAt) return true;
  if (!accepted) return false;
  await prisma.professionalProfile.update({
    where: { id: professionalId },
    data: { forumRulesAt: new Date() },
  });
  return true;
}

async function teamRecipients() {
  const contact = contactEmail();
  if (contact) return [contact];
  const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { email: true } });
  return admins.map((a) => a.email);
}

function revalidateForum(slug?: string) {
  revalidatePath("/comunidad");
  if (slug) revalidatePath(`/comunidad/${slug}`);
  revalidatePath("/admin/comunidad");
}

export async function createForumThread(input: ForumThreadInput) {
  return safe(async () => {
    const a = await authorForAction();
    const parsed = forumThreadSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    const v = parsed.data;
    if (!(await ensureRules(a.professionalId, a.rulesAt, v.rules)))
      return fail("Aceptá las reglas de la Comunidad para publicar.");
    // La cuenta oficial del equipo (admin) no tiene tope diario: publica materiales en tanda.
    if (a.kind !== "admin") {
      const today = await prisma.forumThread.count({
        where: { authorId: a.professionalId, createdAt: { gte: new Date(Date.now() - DAY) } },
      });
      if (today >= FORUM_LIMITS.threadsPerDay)
        return fail("Ya publicaste mucho hoy. Seguí mañana.");
    }
    const files = await looseAttachments(a.professionalId, v.attachments);
    if (!files) return fail("No encontramos alguno de los PDF. Volvé a subirlo.");

    const thread = await prisma.forumThread.create({
      data: {
        slug: threadSlug(v.title),
        authorId: a.professionalId,
        kind: v.kind,
        category: v.category,
        visibility: v.visibility,
        title: v.title,
        body: v.body,
        attachments: { connect: files.map((id) => ({ id })) },
      },
      select: { id: true, slug: true },
    });
    await audit({
      actorId: a.userId,
      action: "create",
      entityType: "ForumThread",
      entityId: thread.id,
    });
    revalidateForum();
    return ok({ slug: thread.slug });
  });
}

export async function createForumReply(input: ForumReplyInput) {
  return safe(async () => {
    const a = await authorForAction();
    const parsed = forumReplySchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    const v = parsed.data;
    if (!(await ensureRules(a.professionalId, a.rulesAt, v.rules)))
      return fail("Aceptá las reglas de la Comunidad para responder.");
    const thread = await prisma.forumThread.findFirst({
      where: { id: v.threadId, status: "PUBLISHED" },
      select: {
        id: true,
        slug: true,
        title: true,
        authorId: true,
        author: { select: { user: { select: { email: true } } } },
      },
    });
    if (!thread) return fail("Esa publicación ya no está disponible.");
    const today = await prisma.forumReply.count({
      where: { authorId: a.professionalId, createdAt: { gte: new Date(Date.now() - DAY) } },
    });
    if (today >= FORUM_LIMITS.repliesPerDay) return fail("Ya respondiste mucho hoy. Seguí mañana.");
    const files = await looseAttachments(a.professionalId, v.attachments);
    if (!files) return fail("No encontramos alguno de los PDF. Volvé a subirlo.");

    const now = new Date();
    const [reply] = await prisma.$transaction([
      prisma.forumReply.create({
        data: {
          threadId: thread.id,
          authorId: a.professionalId,
          body: v.body,
          attachments: { connect: files.map((id) => ({ id })) },
        },
        select: { id: true },
      }),
      prisma.forumThread.update({
        where: { id: thread.id },
        data: { replyCount: { increment: 1 }, lastActivityAt: now },
      }),
    ]);
    await audit({
      actorId: a.userId,
      action: "create",
      entityType: "ForumReply",
      entityId: reply.id,
    });

    // Aviso por mail a quien abrió el hilo (si no se responde a sí misma).
    if (thread.authorId !== a.professionalId) {
      const author = await prisma.professionalProfile.findUnique({
        where: { id: a.professionalId },
        select: { displayName: true, user: { select: { role: true } } },
      });
      after(() =>
        sendEmailQuietly(
          {
            to: thread.author.user.email,
            subject: `Anclaje: te respondieron en la Comunidad`,
            text: [
              `${author ? forumAuthorName(author) : "Una colega"} respondió a "${thread.title}".`,
              `\nLeela en: ${appUrl(`/comunidad/${thread.slug}`)}`,
            ].join("\n"),
          },
          "respuesta en el foro",
        ),
      );
    }
    revalidateForum(thread.slug);
    return ok(undefined);
  });
}

/** La autora puede borrar su hilo (con sus respuestas) o su respuesta. */
export async function deleteMyForumPost(target: "thread" | "reply", id: string) {
  return safe(async () => {
    const a = await authorForAction();
    if (target === "thread") {
      const t = await prisma.forumThread.findFirst({
        where: { id: String(id), authorId: a.professionalId },
        select: { id: true },
      });
      if (!t) return fail("No encontramos esa publicación");
      const files = await prisma.forumAttachment.findMany({
        where: { OR: [{ threadId: t.id }, { reply: { threadId: t.id } }] },
        select: { storageKey: true },
      });
      await prisma.forumThread.delete({ where: { id: t.id } });
      dropFiles(files.map((f) => f.storageKey));
      await audit({
        actorId: a.userId,
        action: "delete",
        entityType: "ForumThread",
        entityId: t.id,
      });
      revalidateForum();
      return ok(undefined);
    }
    const r = await prisma.forumReply.findFirst({
      where: { id: String(id), authorId: a.professionalId },
      select: {
        id: true,
        status: true,
        thread: { select: { id: true, slug: true } },
        attachments: { select: { storageKey: true } },
      },
    });
    if (!r) return fail("No encontramos esa respuesta");
    await prisma.$transaction([
      prisma.forumReply.delete({ where: { id: r.id } }),
      ...(r.status === "PUBLISHED"
        ? [
            prisma.forumThread.update({
              where: { id: r.thread.id },
              data: { replyCount: { decrement: 1 } },
            }),
          ]
        : []),
    ]);
    dropFiles(r.attachments.map((f) => f.storageKey));
    await audit({ actorId: a.userId, action: "delete", entityType: "ForumReply", entityId: r.id });
    revalidateForum(r.thread.slug);
    return ok(undefined);
  });
}

/** Cualquier persona con sesión puede reportar algo que ve. Le avisa al admin. */
export async function reportForumPost(input: {
  threadId?: string;
  replyId?: string;
  reason: string;
}) {
  return safe(async () => {
    const v = await getForumViewer();
    if (v.kind === "anon") return fail("Ingresá para reportar.");
    const parsed = forumReportSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    const { threadId, replyId, reason } = parsed.data;

    // Solo se reporta lo que esta persona puede ver.
    const visible = threadId
      ? await prisma.forumThread.findFirst({
          where: {
            id: threadId,
            status: "PUBLISHED",
            ...(!seesColleagues(v) && { visibility: "PUBLIC" as const }),
          },
          select: { slug: true, title: true },
        })
      : await prisma.forumReply
          .findFirst({
            where: {
              id: replyId,
              status: "PUBLISHED",
              thread: {
                status: "PUBLISHED",
                ...(!seesColleagues(v) && { visibility: "PUBLIC" as const }),
              },
            },
            select: { thread: { select: { slug: true, title: true } } },
          })
          .then((r) => r?.thread ?? null);
    if (!visible) return fail("No encontramos esa publicación");

    const already = await prisma.forumReport.count({
      where: {
        reporterId: v.userId,
        resolvedAt: null,
        ...(threadId ? { threadId } : { replyId }),
      },
    });
    if (already) return ok(undefined);
    const recent = await prisma.forumReport.count({
      where: { reporterId: v.userId, createdAt: { gte: new Date(Date.now() - DAY) } },
    });
    if (recent >= 20) return fail("Ya mandaste muchos reportes hoy.");

    await prisma.forumReport.create({
      data: { reporterId: v.userId, threadId: threadId ?? null, replyId: replyId ?? null, reason },
    });
    after(async () => {
      for (const to of await teamRecipients()) {
        await sendEmailQuietly(
          {
            to,
            subject: "Anclaje: reportaron algo en la Comunidad",
            text: [
              `Reportaron ${threadId ? "una publicación" : "una respuesta"} en "${visible.title}".`,
              `\nRevisalo en: ${appUrl("/admin/comunidad")}`,
            ].join("\n"),
          },
          "reporte en el foro",
        );
      }
    });
    revalidatePath("/admin/comunidad");
    return ok(undefined);
  });
}

/** Admin: ocultar (o volver a mostrar) un hilo o una respuesta. Cierra los reportes abiertos. */
export async function moderateForumPost(input: {
  target: "thread" | "reply";
  id: string;
  action: "hide" | "restore";
  reason?: string;
}) {
  return safe(async () => {
    const admin = await adminForAction();
    const parsed = forumModerationSchema.safeParse(input);
    if (!parsed.success) return fail(firstIssue(parsed.error));
    const { target, id, action, reason } = parsed.data;
    const hide = action === "hide";
    const status = hide ? ("HIDDEN" as const) : ("PUBLISHED" as const);
    let slug: string;

    if (target === "thread") {
      const t = await prisma.forumThread.update({
        where: { id },
        data: { status, hiddenReason: hide ? reason || null : null },
        select: { slug: true },
      });
      slug = t.slug;
      await prisma.forumReport.updateMany({
        where: { threadId: id, resolvedAt: null },
        data: { resolvedAt: new Date() },
      });
    } else {
      const r = await prisma.forumReply.findUnique({
        where: { id },
        select: { status: true, threadId: true, thread: { select: { slug: true } } },
      });
      if (!r) return fail("No encontramos esa respuesta");
      slug = r.thread.slug;
      if (r.status !== status) {
        await prisma.$transaction([
          prisma.forumReply.update({
            where: { id },
            data: { status, hiddenReason: hide ? reason || null : null },
          }),
          prisma.forumThread.update({
            where: { id: r.threadId },
            data: { replyCount: { increment: hide ? -1 : 1 } },
          }),
        ]);
      }
      await prisma.forumReport.updateMany({
        where: { replyId: id, resolvedAt: null },
        data: { resolvedAt: new Date() },
      });
    }
    await audit({
      actorId: admin.id,
      action: "update",
      entityType: target === "thread" ? "ForumThread" : "ForumReply",
      entityId: id,
      meta: { status },
    });
    revalidateForum(slug);
    return ok(undefined);
  });
}

/** Admin: descartar un reporte sin ocultar nada. */
export async function dismissForumReport(id: string) {
  return safe(async () => {
    const admin = await adminForAction();
    await prisma.forumReport.update({
      where: { id: String(id) },
      data: { resolvedAt: new Date() },
    });
    await audit({ actorId: admin.id, action: "update", entityType: "ForumReport", entityId: id });
    revalidatePath("/admin/comunidad");
    return ok(undefined);
  });
}

/** Saca un PDF que se subió pero todavía no se publicó (la "x" del formulario). */
export async function discardForumUpload(id: string) {
  return safe(async () => {
    const a = await authorForAction();
    const att = await prisma.forumAttachment.findFirst({
      where: { id: String(id), uploaderId: a.professionalId, threadId: null, replyId: null },
      select: { id: true, storageKey: true },
    });
    if (!att) return ok(undefined);
    await prisma.forumAttachment.delete({ where: { id: att.id } });
    dropFiles([att.storageKey]);
    return ok(undefined);
  });
}
