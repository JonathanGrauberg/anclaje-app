import { z } from "zod";

// Foro público de la Comunidad. Se valida igual en cliente y servidor.

export const FORUM_KINDS = ["QUESTION", "MATERIAL", "SHARE"] as const;
export type ForumKindValue = (typeof FORUM_KINDS)[number];

export const FORUM_KIND_LABEL: Record<ForumKindValue, string> = {
  QUESTION: "Pregunta",
  MATERIAL: "Busco material",
  SHARE: "Comparto",
};

export const FORUM_KIND_SLUG: Record<ForumKindValue, string> = {
  QUESTION: "preguntas",
  MATERIAL: "material",
  SHARE: "aportes",
};

/** Categorías fijas: así se puede filtrar y no aparecen 30 variantes de lo mismo. */
export const FORUM_CATEGORIES = [
  "Clínica",
  "Infancias y adolescencias",
  "Parejas y familias",
  "Evaluación y tests",
  "Material y recursos",
  "Consultorio y gestión",
  "Formación",
  "Otros",
] as const;

export const forumThreadSchema = z.object({
  kind: z.enum(FORUM_KINDS),
  category: z.enum(FORUM_CATEGORIES, { message: "Elegí una categoría" }),
  visibility: z.enum(["PUBLIC", "COLLEAGUES"]),
  title: z.string().trim().min(8, "Poné un título un poco más largo").max(150),
  body: z.string().trim().min(10, "Contá un poco más").max(10_000),
  /** Solo hace falta la primera vez (si todavía no aceptó las reglas). */
  rules: z.boolean().optional(),
  /** PDFs ya subidos (ids de ForumAttachment). */
  attachments: z.array(z.string().min(1).max(40)).max(3, "Hasta 3 PDF").optional(),
});
export type ForumThreadInput = z.input<typeof forumThreadSchema>;

export const forumReplySchema = z.object({
  threadId: z.string().min(1).max(40),
  body: z.string().trim().min(2, "Escribí tu respuesta").max(5_000),
  rules: z.boolean().optional(),
  /** PDFs ya subidos (ids de ForumAttachment). */
  attachments: z.array(z.string().min(1).max(40)).max(3, "Hasta 3 PDF").optional(),
});
export type ForumReplyInput = z.input<typeof forumReplySchema>;

export const forumReportSchema = z
  .object({
    threadId: z.string().min(1).max(40).optional(),
    replyId: z.string().min(1).max(40).optional(),
    reason: z.string().trim().min(3, "Contanos brevemente qué pasa").max(500),
  })
  .refine((v) => !!v.threadId !== !!v.replyId, { message: "Reporte inválido" });

export const forumModerationSchema = z.object({
  target: z.enum(["thread", "reply"]),
  id: z.string().min(1).max(40),
  action: z.enum(["hide", "restore"]),
  reason: z.string().trim().max(300).optional(),
});

/** Reglas de la Comunidad: se aceptan una vez, al publicar por primera vez. */
export const FORUM_RULES = [
  {
    title: "Nada que identifique a un paciente",
    text: "Ni nombres, ni edad exacta, ni lugar, trabajo, fechas o detalles que lo hagan reconocible. Si contás un caso, cambiá los datos. El secreto profesional sigue valiendo acá.",
  },
  {
    title: "Respeto entre colegas",
    text: "Se puede discrepar, pero sin agresiones, descalificaciones ni burlas a colegas, pacientes o enfoques.",
  },
  {
    title: "Solo material que puedas compartir",
    text: "Nada pirateado: ni libros escaneados, ni tests o manuales con derechos de autor, ni links a descargas truchas. Sí artículos de acceso abierto y material propio.",
  },
  {
    title: "Sin publicidad ni spam",
    text: "Podés contar lo que hacés si suma a la charla, pero la Comunidad no es un espacio de avisos.",
  },
  {
    title: "No es un espacio de atención",
    text: "Es para colegas. No se atienden consultas de pacientes ni urgencias.",
  },
] as const;
