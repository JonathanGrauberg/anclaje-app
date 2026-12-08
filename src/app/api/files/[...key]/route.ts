import { NextResponse, type NextRequest } from "next/server";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { forumAttachmentVisible, getForumViewer } from "@/lib/forum";
import { getSession } from "@/lib/session";
import { isValidKey, storage } from "@/lib/storage";

// Descarga/visualización de un archivo, con chequeo de permisos en el servidor:
// - profesional: recursos propios, y resultados externos y archivos de la ficha que cargó ella
//   (con vínculo activo).
// - paciente: recursos que le asignaron o que le adjuntaron en una devolución.
// - Comunidad: cualquier profesional ve lo aprobado; la autora, lo suyo; el admin, todo.
// - Foro: con la misma visibilidad que el hilo o la respuesta que lo lleva (ver forumFile).
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/files/[...key]">) {
  const key = (await ctx.params).key.join("/");
  const notFound = () => new NextResponse("No encontrado", { status: 404 });
  if (!isValidKey(key)) return notFound();

  // Foro de la Comunidad: lo público se descarga sin cuenta (como se lee el hilo).
  if (key.startsWith("forum/")) return forumFile(key);

  const session = await getSession();
  if (!session) return new NextResponse("No autorizado", { status: 401 });
  const role = session.user.role ?? "PATIENT";

  let allowed = false;
  let patientId: string | null = null;
  if (key.startsWith("community/")) {
    const item = await prisma.communityItem.findUnique({
      where: { storageKey: key },
      select: { status: true, author: { select: { userId: true } } },
    });
    const isPro = role === "PROFESSIONAL" || role === "ADMIN";
    allowed =
      !!item &&
      (role === "ADMIN" ||
        item.author.userId === session.user.id ||
        (isPro && item.status === "APPROVED"));
  } else if (role === "PATIENT") {
    const patient = await prisma.patientProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (patient) {
      const n = await prisma.resource.count({
        where: {
          storageKey: key,
          OR: [
            { assignments: { some: { patientId: patient.id } } },
            { feedbacks: { some: { patientId: patient.id } } },
          ],
        },
      });
      allowed = n > 0;
    }
  } else {
    const pro = await prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (pro) {
      const own = await prisma.resource.count({
        where: { storageKey: key, professionalId: pro.id },
      });
      if (own) allowed = true;
      else {
        const ext = await prisma.externalResult.findFirst({
          where: {
            storageKey: key,
            professionalId: pro.id,
            patient: { links: { some: { professionalId: pro.id, status: "ACTIVE" } } },
          },
          select: { id: true, patientId: true },
        });
        if (ext) {
          allowed = true;
          patientId = ext.patientId;
          await audit({
            actorId: session.user.id,
            action: "view",
            entityType: "ExternalResultFile",
            entityId: ext.id,
            patientId,
          });
        }
        const pf = ext
          ? null
          : await prisma.patientFile.findFirst({
              where: {
                storageKey: key,
                professionalId: pro.id,
                patient: { links: { some: { professionalId: pro.id, status: "ACTIVE" } } },
              },
              select: { id: true, patientId: true },
            });
        if (pf) {
          allowed = true;
          patientId = pf.patientId;
          await audit({
            actorId: session.user.id,
            action: "view",
            entityType: "PatientFile",
            entityId: pf.id,
            patientId,
          });
        }
      }
    }
  }
  if (!allowed) return notFound();

  const file = await storage().get(key);
  if (!file) return notFound();
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
    },
  });
}

async function forumFile(key: string) {
  const att = await prisma.forumAttachment.findUnique({
    where: { storageKey: key },
    select: {
      fileName: true,
      uploaderId: true,
      thread: { select: { status: true, visibility: true } },
      reply: {
        select: { status: true, thread: { select: { status: true, visibility: true } } },
      },
    },
  });
  if (!att || !forumAttachmentVisible(att, await getForumViewer()))
    return new NextResponse("No encontrado", { status: 404 });
  const file = await storage().get(key);
  if (!file) return new NextResponse("No encontrado", { status: 404 });
  const ascii = att.fileName
    .normalize("NFD")
    .replace(/[^ -~]/g, "")
    .replace(/"/g, "");
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": "application/pdf",
      // Se descarga (no se abre en el sitio): es un archivo que subió otra persona.
      "Content-Disposition": `attachment; filename="${ascii || "material.pdf"}"; filename*=UTF-8''${encodeURIComponent(att.fileName)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=600",
    },
  });
}
