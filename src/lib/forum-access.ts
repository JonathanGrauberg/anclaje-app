import type { ForumViewer } from "./forum";

// Reglas puras del foro (sin base de datos), para poder testearlas.

/** ¿Puede ver los hilos "solo colegas"? */
export const seesColleagues = (v: ForumViewer) => v.kind === "pro" || v.kind === "admin";

/** Nombre de archivo presentable: sin rutas ni caracteres raros, terminado en .pdf. */
export function cleanPdfName(name: string) {
  const base = name
    .split(/[\/]/)
    .pop()!
    .replace(/\.pdf$/i, "")
    .replace(/[^\p{L}\p{N} ._()-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return `${base || "material"}.pdf`;
}

type PostState = { status: "PUBLISHED" | "HIDDEN"; visibility: "PUBLIC" | "COLLEAGUES" };

/**
 * ¿Este visitante puede bajar el PDF? Igual que el hilo: lo oculto solo el admin, "solo colegas"
 * solo profesionales; lo suelto (sin publicar) solo quien lo subió.
 */
export function forumAttachmentVisible(
  att: {
    uploaderId: string;
    thread: PostState | null;
    reply: { status: PostState["status"]; thread: PostState } | null;
  },
  v: ForumViewer,
) {
  const mine = (v.kind === "pro" || v.kind === "admin") && v.professionalId === att.uploaderId;
  const thread = att.thread ?? att.reply?.thread;
  if (!thread) return mine;
  if (v.kind === "admin") return true;
  if (thread.status !== "PUBLISHED" || att.reply?.status === "HIDDEN") return false;
  return thread.visibility === "PUBLIC" || seesColleagues(v);
}
