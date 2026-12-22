import { HelpCircle, Lock, MessageCircle, MessagesSquare, PenLine, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { PdfPreview } from "@/components/community/pdf-preview";
import { AuthorAvatar, AuthorLine, TeamAvatar } from "@/components/community/post-author";
import { ShareButton } from "@/components/community/share-button";
import { EmptyState } from "@/components/ui/misc";
import { prisma } from "@/lib/db";
import {
  authorCards,
  forumCanPost,
  getForumViewer,
  seesColleagues,
  visibleThreadsWhere,
} from "@/lib/forum";
import { avatarUrl } from "@/lib/public-profile";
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
  robots: { index: true, follow: true, "max-image-preview": "large" },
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
  MATERIAL: "bg-sun-soft text-foreground",
  SHARE: "bg-muted text-foreground",
};

const TAB_LABEL: Record<ForumKindValue, string> = {
  QUESTION: "Preguntas",
  MATERIAL: "Busco material",
  SHARE: "Aportes",
};

function excerpt(body: string) {
  const plain = body
    .replace(/[#*_>`]/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 320 ? `${plain.slice(0, 320).trimEnd()}…` : plain;
}

export default async function ForumPage({ searchParams }: PageProps<"/comunidad">) {
  const v = await getForumViewer();
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const kind = FORUM_KINDS.find((k) => FORUM_KIND_SLUG[k] === str("tipo"));
  const category = FORUM_CATEGORIES.find((c) => c === str("categoria"));
  const q = str("q").trim().slice(0, 80);
  const searching = str("buscar") === "1";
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
        author: {
          select: {
            id: true,
            displayName: true,
            verifiedAt: true,
            user: { select: { role: true } },
          },
        },
        attachments: {
          orderBy: { createdAt: "asc" },
          select: { id: true, storageKey: true, fileName: true, sizeBytes: true },
        },
      },
    }),
    prisma.forumThread.count({ where }),
  ]);
  const cards = await authorCards(threads.map((t) => t.author.id));

  const canWrite = forumCanPost(v) || v.kind === "anon";
  const me =
    (v.kind === "pro" || v.kind === "admin") && v.professionalId
      ? await prisma.professionalProfile.findUnique({
          where: { id: v.professionalId },
          select: { displayName: true, photoKey: true, publicProfile: true },
        })
      : null;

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
    <div className="flex flex-col">
      <h1 className="sr-only">Comunidad de Anclaje</h1>

      {/* Pestañas, como en las redes */}
      <nav
        aria-label="Tipo de publicación"
        className="bg-background/90 sticky top-14 z-10 flex [scrollbar-width:none] overflow-x-auto border-b backdrop-blur lg:top-0"
      >
        {[undefined, ...FORUM_KINDS].map((k) => {
          const active = k === kind;
          return (
            <Link
              key={k ?? "all"}
              href={href({ tipo: k ? FORUM_KIND_SLUG[k] : undefined, pagina: undefined })}
              aria-current={active ? "page" : undefined}
              className={cn(
                "hover:bg-muted/60 relative flex-1 px-4 py-3.5 text-center text-sm whitespace-nowrap",
                active ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {k ? TAB_LABEL[k] : "Todo"}
              {active && (
                <span className="bg-primary absolute inset-x-1/2 bottom-0 h-1 w-14 -translate-x-1/2 rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Buscador (en PC ancha está en la columna derecha) */}
      <form
        id="buscar"
        action="/comunidad"
        role="search"
        className={cn(
          "flex-col gap-2 border-b px-4 py-3 xl:hidden",
          searching || q || category ? "flex" : "hidden sm:flex",
        )}
      >
        {kind && <input type="hidden" name="tipo" value={FORUM_KIND_SLUG[kind]} />}
        <div className="relative">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
            aria-hidden
          />
          <input
            name="q"
            defaultValue={q}
            autoFocus={searching}
            placeholder="Buscar en la Comunidad"
            aria-label="Buscar en la Comunidad"
            className="bg-muted focus-visible:ring-ring w-full rounded-full py-2.5 pr-4 pl-10 text-sm focus-visible:ring-2 focus-visible:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <select
            name="categoria"
            defaultValue={category ?? ""}
            aria-label="Tema"
            className="border-input bg-card min-w-0 flex-1 rounded-full border px-3 py-2 text-sm"
          >
            <option value="">Todos los temas</option>
            {FORUM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button className="bg-primary-soft text-primary rounded-full px-4 py-2 text-sm font-medium">
            Buscar
          </button>
        </div>
      </form>

      {filtered && (
        <p className="text-muted-foreground flex flex-wrap items-center gap-2 border-b px-4 py-2.5 text-sm">
          {total === 1 ? "1 publicación" : `${total} publicaciones`}
          {category && <> en «{category}»</>}
          {q && <> con «{q}»</>}
          <Link href="/comunidad" className="text-primary ml-auto font-medium hover:underline">
            Ver todo
          </Link>
        </p>
      )}

      {/* Para escribir, como el "¿Qué está pasando?" de las redes */}
      {canWrite && !filtered && page === 1 && (
        <div className="flex gap-3 border-b px-4 py-4">
          {v.kind === "admin" ? (
            <TeamAvatar size={44} />
          ) : me ? (
            <Avatar
              name={me.displayName}
              url={me.publicProfile ? avatarUrl(me.photoKey) : null}
              size={44}
            />
          ) : (
            <span className="bg-muted text-muted-foreground inline-flex size-11 shrink-0 items-center justify-center rounded-full">
              <PenLine className="size-5" aria-hidden />
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <Link
              href="/comunidad/nueva"
              className="text-muted-foreground hover:bg-muted/60 rounded-2xl border px-4 py-3 text-[15px]"
            >
              ¿Qué querés preguntar o compartir con colegas?
            </Link>
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              {FORUM_KINDS.map((k) => (
                <Link
                  key={k}
                  href={`/comunidad/nueva?tipo=${FORUM_KIND_SLUG[k]}`}
                  className={cn("rounded-full px-3 py-1.5 hover:brightness-95", KIND_TONE[k])}
                >
                  {k === "QUESTION"
                    ? "Hacer una pregunta"
                    : k === "MATERIAL"
                      ? "Pedir material"
                      : "Compartir algo"}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {v.kind === "anon" && !filtered && page === 1 && (
        <p className="bg-primary-soft/50 border-b px-4 py-3 text-sm lg:hidden">
          Leer es libre. Para publicar o responder,{" "}
          <Link href="/ingresar?next=/comunidad" className="text-primary font-semibold underline">
            ingresá
          </Link>{" "}
          o{" "}
          <Link
            href="/registrarse?tipo=profesional&next=/comunidad"
            className="text-primary font-semibold underline"
          >
            creá tu cuenta profesional gratis
          </Link>
          .
        </p>
      )}
      {v.kind === "patient" && (
        <p className="text-muted-foreground border-b px-4 py-3 text-sm">
          Podés leer todo lo público. Para publicar hace falta una cuenta profesional.
        </p>
      )}

      {threads.length === 0 ? (
        <div className="p-4">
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
              ? "Probá con otra palabra o tema."
              : "Sé la primera en preguntar algo o compartir un material."}
          </EmptyState>
        </div>
      ) : (
        <ul className="flex flex-col">
          {threads.map((t) => {
            const [pdf, ...more] = t.attachments;
            const card = cards.get(t.author.id);
            return (
              <li key={t.id}>
                <article className="hover:bg-muted/30 relative flex gap-3 border-b px-4 py-4 transition-colors">
                  <AuthorAvatar author={t.author} card={card} />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <AuthorLine author={t.author} card={card} date={t.createdAt} />
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                      <span className={cn("rounded-full px-2 py-0.5", KIND_TONE[t.kind])}>
                        {t.kind === "QUESTION" && (
                          <HelpCircle className="mr-1 inline size-3" aria-hidden />
                        )}
                        {FORUM_KIND_LABEL[t.kind]}
                      </span>
                      <Link
                        href={href({ categoria: t.category, pagina: undefined })}
                        className="text-muted-foreground hover:text-foreground relative z-10 rounded-full border px-2 py-0.5"
                      >
                        {t.category}
                      </Link>
                      {t.visibility === "COLLEAGUES" && (
                        <span className="text-muted-foreground rounded-full border px-2 py-0.5">
                          <Lock className="mr-1 inline size-3" aria-hidden />
                          Solo colegas
                        </span>
                      )}
                    </div>
                    <h2 className="text-[17px] leading-snug font-semibold">
                      <Link
                        href={`/comunidad/${t.slug}`}
                        className="focus-visible:ring-ring rounded-sm after:absolute after:inset-0 after:content-[''] focus-visible:ring-2 focus-visible:outline-none"
                      >
                        {t.title}
                      </Link>
                    </h2>
                    <p className="text-foreground/85 text-[15px] leading-relaxed">
                      {excerpt(t.body)}
                    </p>
                    {pdf && (
                      <div className="mt-1">
                        <PdfPreview
                          src={`/api/files/${pdf.storageKey}`}
                          fileName={pdf.fileName}
                          sizeBytes={pdf.sizeBytes}
                        />
                        {more.length > 0 && (
                          <p className="text-muted-foreground mt-1.5 text-xs">
                            + {more.length === 1 ? "1 PDF más" : `${more.length} PDF más`}
                          </p>
                        )}
                      </div>
                    )}
                    <div className="-ml-2 flex items-center gap-4">
                      <span className="text-muted-foreground inline-flex items-center gap-1.5 px-2 py-1.5 text-xs">
                        <MessageCircle className="size-4" aria-hidden />
                        {t.replyCount === 0
                          ? "Responder"
                          : t.replyCount === 1
                            ? "1 respuesta"
                            : `${t.replyCount} respuestas`}
                      </span>
                      {t.visibility === "PUBLIC" && (
                        <ShareButton path={`/comunidad/${t.slug}`} title={t.title} />
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Páginas" className="flex items-center justify-center gap-3 py-5 text-sm">
          {page > 1 && (
            <Link href={href({ pagina: String(page - 1) })} className="text-primary underline">
              Más nuevas
            </Link>
          )}
          <span className="text-muted-foreground">
            Página {page} de {pages}
          </span>
          {page < pages && (
            <Link href={href({ pagina: String(page + 1) })} className="text-primary underline">
              Más viejas
            </Link>
          )}
        </nav>
      )}

      {seesColleagues(v) && (
        <p className="text-muted-foreground px-4 py-4 text-center text-xs">
          Ves también las publicaciones «Solo colegas», que no aparecen para el público ni en
          Google.
        </p>
      )}
    </div>
  );
}
