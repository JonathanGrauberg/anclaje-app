import "server-only";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { getBilling } from "@/lib/mercadopago";
import { avatarUrl } from "@/lib/public-profile";
import { getSession } from "@/lib/session";

// Foro público de la Comunidad (/comunidad). Lo lee cualquiera; los hilos "solo colegas" los ven
// solo profesionales con sesión. Publica y responde quien tenga cuenta profesional (con o sin plan:
// no hace falta usar el resto de la app). Ver docs/DECISIONES.md.

export type ForumViewer =
  | { kind: "anon" }
  | { kind: "patient"; userId: string }
  | { kind: "admin"; userId: string; professionalId: string | null; rulesAt: Date | null }
  | { kind: "pro"; userId: string; professionalId: string; rulesAt: Date | null; blocked: boolean };

/** Quién está mirando. Cacheado por request. */
export const getForumViewer = cache(async (): Promise<ForumViewer> => {
  const session = await getSession();
  if (!session) return { kind: "anon" };
  const role = session.user.role ?? "PATIENT";
  if (role === "PATIENT") return { kind: "patient", userId: session.user.id };
  const p = await prisma.professionalProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, forumRulesAt: true, accessBlocked: true },
  });
  if (role === "ADMIN")
    return {
      kind: "admin",
      userId: session.user.id,
      professionalId: p?.id ?? null,
      rulesAt: p?.forumRulesAt ?? null,
    };
  if (!p) return { kind: "anon" }; // entró con Google y todavía no cargó la matrícula
  return {
    kind: "pro",
    userId: session.user.id,
    professionalId: p.id,
    rulesAt: p.forumRulesAt,
    blocked: p.accessBlocked,
  };
});

export {
  cleanPdfName,
  FORUM_TEAM_NAME,
  forumAttachmentVisible,
  forumAuthorName,
  seesColleagues,
} from "./forum-access";
import { FORUM_TEAM_NAME, seesColleagues } from "./forum-access";

/** Filtro de lo que se lista para este visitante (lo oculto por el admin no se lista nunca). */
export function visibleThreadsWhere(v: ForumViewer) {
  return {
    status: "PUBLISHED" as const,
    ...(!seesColleagues(v) && { visibility: "PUBLIC" as const }),
  };
}

export function threadSlug(title: string) {
  const base = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70)
    .replace(/-$/, "");
  return `${base || "hilo"}-${randomBytes(3).toString("hex")}`;
}

export type AuthorCard = { slug: string; photo: string | null; headline: string | null };

/**
 * Perfil público de cada autora (solo si se ve: activado, verificado, con acceso): link, foto y
 * su línea de presentación. Las que no lo tienen activo se muestran con sus iniciales.
 */
export async function authorCards(ids: string[]) {
  const unique = [...new Set(ids)];
  const out = new Map<string, AuthorCard>();
  if (!unique.length) return out;
  const pros = await prisma.professionalProfile.findMany({
    where: {
      id: { in: unique },
      publicProfile: true,
      slug: { not: null },
      verifiedAt: { not: null },
      accessBlocked: false,
      user: { role: "PROFESSIONAL" },
    },
    select: { id: true, slug: true, photoKey: true, headline: true },
  });
  const access = await Promise.all(pros.map((p) => getBilling(p.id)));
  pros.forEach((p, i) => {
    if (access[i]!.access)
      out.set(p.id, { slug: p.slug!, photo: avatarUrl(p.photoKey), headline: p.headline });
  });
  return out;
}

/** Hilos públicos para el sitemap. */
/** Últimas publicaciones abiertas a todo el mundo (para la landing). */
export async function latestPublicThreads(take = 4) {
  return prisma.forumThread.findMany({
    where: { status: "PUBLISHED", visibility: "PUBLIC" },
    orderBy: { createdAt: "desc" },
    take,
    select: { slug: true, title: true, createdAt: true },
  });
}

export async function sitemapThreads() {
  return prisma.forumThread.findMany({
    where: { status: "PUBLISHED", visibility: "PUBLIC" },
    orderBy: { lastActivityAt: "desc" },
    take: 5000,
    select: { slug: true, lastActivityAt: true },
  });
}

export const FORUM_LIMITS = {
  /** PDFs por publicación o respuesta, y subidas por día. */
  attachmentsPerPost: 3,
  uploadsPerDay: 20,
  threadsPerDay: 5,
  repliesPerDay: 40,
} as const;

/** ¿Puede publicar? Profesionales no bloqueadas y cualquier admin (firma como equipo). */
export const forumCanPost = (v: ForumViewer) =>
  (v.kind === "pro" && !v.blocked) || v.kind === "admin";

/**
 * Quien publica. El admin sin perfil profesional recibe uno mínimo ("Equipo .anclaje", ya
 * verificado) para poder ser autor; en el foro se muestra igual como equipo.
 */
export async function forumAuthor() {
  const v = await getForumViewer();
  if (v.kind === "pro" && !v.blocked) return v;
  if (v.kind !== "admin") return null;
  if (v.professionalId) return { ...v, professionalId: v.professionalId, blocked: false };
  const p = await prisma.professionalProfile.upsert({
    where: { userId: v.userId },
    update: {},
    create: { userId: v.userId, displayName: FORUM_TEAM_NAME, verifiedAt: new Date() },
    select: { id: true },
  });
  return { ...v, professionalId: p.id, blocked: false };
}
