import { Lock, MessageSquare, MessagesSquare } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState } from "@/components/ui/misc";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { forumAuthorName, getForumViewer, seesColleagues, visibleThreadsWhere } from "@/lib/forum";
import { cn } from "@/lib/utils";
import {
  FORUM_CATEGORIES,
  FORUM_KIND_LABEL,
  FORUM_KIND_SLUG,
  FORUM_KINDS,
  type ForumKindValue,
} from "@/lib/validation/forum";

export const metadata: Metadata = {
  title: { absolute: "Comunidad · Preguntas y material entre colegas de la psicología | Anclaje" },
  description:
    "Foro entre psicólogas y psicólogos de Argentina: preguntá, pedí material y compartí recursos para el consultorio.",
  alternates: { canonical: "/comunidad" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Anclaje",
    url: "/comunidad",
    title: "Comunidad de Anclaje",
    description: "Preguntas, material y recursos entre colegas de la psicología.",
  },
};

const PAGE = 30;

const KIND_TONE: Record<ForumKindValue, string> = {
  QUESTION: "bg-primary-soft text-primary",
  MATERIAL: "bg-sun-soft",
  SHARE: "bg-muted",
};

function excerpt(body: string) {
  const plain = body
    .replace(/[#*_>`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 180 ? `${plain.slice(0, 180).trimEnd()}…` : plain;
}

export default async function ForumPage({ searchParams }: PageProps<"/comunidad">) {
  const v = await getForumViewer();
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const kind = FORUM_KINDS.find((k) => FORUM_KIND_SLUG[k] === str("tipo"));
  const category = FORUM_CATEGORIES.find((c) => c === str("categoria"));
  const q = str("q").trim().slice(0, 80);
  const page = Math.max(1, Math.min(100, Number.parseInt(str("pagina")) || 1));

  const where = {
    ...visibleThreadsWhere(v),
    ...(kind && { kind }),
    ...(category && { category }),
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" as const } },
        { body: { contains: q, mode: "insensitive" as const } },
      ],
    }),
  };
  const [threads, total] = await Promise.all([
    prisma.forumThread.findMany({
      where,
      orderBy: { lastActivityAt: "desc" },
      skip: (page - 1) * PAGE,
      take: PAGE,
      select: {
        id: true,
        slug: true,
        kind: true,
        category: true,
        visibility: true,
        title: true,
        body: true,
        replyCount: true,
        createdAt: true,
        author: { select: { displayName: true, user: { select: { role: true } } } },
      },
    }),
    prisma.forumThread.count({ where }),
  ]);

  const href = (over: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = {
      tipo: kind ? FORUM_KIND_SLUG[kind] : undefined,
      categoria: category,
      q: q || undefined,
      ...over,
    };
    for (const [k, val] of Object.entries(merged)) if (val) params.set(k, val);
    const s = params.toString();
    return s ? `/comunidad?${s}` : "/comunidad";
  };
  const filtered = !!(kind || category || q);
  const pages = Math.ceil(total / PAGE);

  return (
    <div className="flex flex-col gap-6">
      <section className="from-primary-soft via-card to-sun-soft/60 rounded-3xl border bg-gradient-to-br p-6 sm:p-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Comunidad</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl sm:text-lg">
          Un espacio entre colegas de la psicología: preguntá, pedí material y compartí lo que te
          sirve en el consultorio.
        </p>
        {v.kind === "anon" && (
          <p className="mt-4 text-sm">
            Leer es libre. Para publicar o responder,{" "}
            <Link href="/ingresar?next=/comunidad" className="text-primary font-medium underline">
              ingresá
            </Link>{" "}
            o{" "}
            <Link
              href="/registrarse?tipo=profesional"
              className="text-primary font-medium underline"
            >
              creá tu cuenta profesional gratis
            </Link>
            .
          </p>
        )}
        {v.kind === "patient" && (
          <p className="mt-4 text-sm">
            Podés leer todo lo público. Para publicar hace falta una cuenta profesional.
          </p>
        )}
      </section>

      <div className="flex flex-col gap-3">
        <nav aria-label="Tipo de publicación" className="flex flex-wrap gap-2">
          {[undefined, ...FORUM_KINDS].map((k) => {
            const active = k === kind;
            return (
              <Link
                key={k ?? "all"}
                href={href({ tipo: k ? FORUM_KIND_SLUG[k] : undefined, pagina: undefined })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium",
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card hover:bg-muted",
                )}
              >
                {k ? FORUM_KIND_LABEL[k] : "Todo"}
              </Link>
            );
          })}
        </nav>
        <form className="flex flex-wrap gap-2" role="search" action="/comunidad">
          {kind && <input type="hidden" name="tipo" value={FORUM_KIND_SLUG[kind]} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar en la Comunidad"
            aria-label="Buscar en la Comunidad"
            className="border-input bg-card min-w-0 basis-full rounded-full border px-4 py-2 text-sm sm:flex-1 sm:basis-auto"
          />
          <select
            name="categoria"
            defaultValue={category ?? ""}
            aria-label="Categoría"
            className="border-input bg-card rounded-full border px-3 py-2 text-sm"
          >
            <option value="">Todas las categorías</option>
            {FORUM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button className="bg-primary-soft text-primary rounded-full px-4 py-2 text-sm font-medium">
            Buscar
          </button>
        </form>
      </div>

      {threads.length === 0 ? (
        <EmptyState
          icon={<MessagesSquare />}
          title={filtered ? "No encontramos nada" : "Todavía no hay publicaciones"}
          action={
            filtered ? (
              <Link href="/comunidad" className="text-primary text-sm font-medium underline">
                Ver todo
              </Link>
            ) : undefined
          }
        >
          {filtered
            ? "Probá con otra palabra o categoría."
            : "Sé la primera en preguntar algo o compartir un material."}
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {threads.map((t) => (
            <li key={t.id}>
              <Link
                href={`/comunidad/${t.slug}`}
                className="bg-card hover:border-primary/40 focus-visible:ring-ring flex flex-col gap-2 rounded-2xl border p-5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={KIND_TONE[t.kind]}>{FORUM_KIND_LABEL[t.kind]}</Badge>
                  <Badge className="bg-transparent">{t.category}</Badge>
                  {t.visibility === "COLLEAGUES" && (
                    <Badge className="bg-transparent">
                      <Lock className="mr-1 inline size-3" aria-hidden />
                      Solo colegas
                    </Badge>
                  )}
                </div>
                <h2 className="text-lg leading-snug font-semibold">{t.title}</h2>
                <p className="text-muted-foreground text-sm">{excerpt(t.body)}</p>
                <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 text-xs">
                  <span>
                    {forumAuthorName(t.author)} · {formatDate(t.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="size-3.5" aria-hidden />
                    {t.replyCount === 1 ? "1 respuesta" : `${t.replyCount} respuestas`}
                  </span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Páginas" className="flex items-center justify-center gap-3 text-sm">
          {page > 1 && (
            <Link href={href({ pagina: String(page - 1) })} className="text-primary underline">
              Anteriores
            </Link>
          )}
          <span className="text-muted-foreground">
            Página {page} de {pages}
          </span>
          {page < pages && (
            <Link href={href({ pagina: String(page + 1) })} className="text-primary underline">
              Siguientes
            </Link>
          )}
        </nav>
      )}

      {seesColleagues(v) && (
        <p className="text-muted-foreground text-center text-xs">
          Ves también las publicaciones «Solo colegas», que no aparecen para el público ni en
          Google.
        </p>
      )}
    </div>
  );
}
