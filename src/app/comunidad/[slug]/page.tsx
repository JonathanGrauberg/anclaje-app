import { ArrowLeft, Download, Lock, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PdfPreview } from "@/components/community/pdf-preview";
import { AuthorAvatar, AuthorLine } from "@/components/community/post-author";
import { ShareButton } from "@/components/community/share-button";
import { MarkdownView } from "@/components/markdown-view";
import { googleEnabled } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import {
  authorCards,
  FORUM_TEAM_NAME,
  forumAuthorName,
  forumCanPost,
  getForumViewer,
  seesColleagues,
  type ForumViewer,
} from "@/lib/forum";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { FORUM_KIND_LABEL } from "@/lib/validation/forum";
import { DeleteMineButton, ModerateButton, ReplyForm, ReportButton } from "../forum-client";

const getThread = cache(async (slug: string) => {
  if (!/^[a-z0-9-]{3,90}$/.test(slug)) return null;
  return prisma.forumThread.findUnique({
    where: { slug },
    include: {
      author: {
        select: { id: true, displayName: true, verifiedAt: true, user: { select: { role: true } } },
      },
      attachments: {
        orderBy: { createdAt: "asc" },
        select: { id: true, storageKey: true, fileName: true, sizeBytes: true },
      },
      replies: {
        orderBy: { createdAt: "asc" },
        take: 500,
        include: {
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
      },
    },
  });
});

/** El hilo, si este visitante lo puede ver (el admin ve también lo que bajó). */
async function threadFor(slug: string, v: ForumViewer) {
  const t = await getThread(slug);
  if (!t) return null;
  if (t.status === "HIDDEN" && v.kind !== "admin") return null;
  if (t.visibility === "COLLEAGUES" && !seesColleagues(v)) return null;
  return t;
}

type Attachment = { id: string; storageKey: string; fileName: string; sizeBytes: number };

/** PDFs adjuntos: vista previa de la primera hoja y botón para descargar (misma visibilidad que el hilo). */
function Attachments({ files, tall = false }: { files: Attachment[]; tall?: boolean }) {
  if (!files.length) return null;
  return (
    <ul className="flex flex-col gap-3" aria-label="Archivos adjuntos">
      {files.map((f) => (
        <li key={f.id} className="flex flex-col gap-2">
          <PdfPreview
            src={`/api/files/${f.storageKey}`}
            fileName={f.fileName}
            sizeBytes={f.sizeBytes}
            tall={tall}
          />
          <a
            href={`/api/files/${f.storageKey}`}
            download={f.fileName}
            className="bg-primary-soft text-primary hover:bg-primary/15 inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
          >
            <Download className="size-4" aria-hidden />
            Descargar PDF
          </a>
        </li>
      ))}
    </ul>
  );
}

function plain(body: string, n: number) {
  const s = body
    .replace(/[#*_>`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > n ? `${s.slice(0, n).trimEnd()}…` : s;
}

export async function generateMetadata({
  params,
}: PageProps<"/comunidad/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await threadFor(slug, await getForumViewer());
  if (!t) return { title: "Publicación no encontrada", robots: { index: false } };
  const indexable = t.status === "PUBLISHED" && t.visibility === "PUBLIC";
  const description = plain(t.body, 155);
  return {
    title: { absolute: `${t.title} · Comunidad | Anclaje` },
    description,
    robots: indexable
      ? { index: true, follow: true, "max-image-preview": "large" }
      : { index: false, follow: false },
    alternates: { canonical: `/comunidad/${t.slug}` },
    openGraph: {
      type: "article",
      locale: "es_AR",
      siteName: "Anclaje",
      url: `/comunidad/${t.slug}`,
      title: t.title,
      description,
    },
  };
}

export default async function ThreadPage({ params }: PageProps<"/comunidad/[slug]">) {
  const { slug } = await params;
  const v = await getForumViewer();
  const t = await threadFor(slug, v);
  if (!t) notFound();

  const isAdmin = v.kind === "admin";
  const myProId = v.kind === "pro" || v.kind === "admin" ? v.professionalId : null;
  const canReply = t.status === "PUBLISHED" && forumCanPost(v);
  const needsRules = (v.kind === "pro" || v.kind === "admin") && !v.rulesAt;
  const replies = t.replies.filter((r) => r.status === "PUBLISHED" || isAdmin);
  const cards = await authorCards([t.author.id, ...replies.map((r) => r.author.id)]);

  const publicReplies = t.replies.filter((r) => r.status === "PUBLISHED");
  const jsonLd =
    t.status === "PUBLISHED" && t.visibility === "PUBLIC"
      ? {
          "@context": "https://schema.org",
          "@type": "DiscussionForumPosting",
          headline: t.title,
          text: plain(t.body, 1000),
          url: `${SITE_URL}/comunidad/${t.slug}`,
          datePublished: t.createdAt.toISOString(),
          dateModified: t.lastActivityAt.toISOString(),
          author:
            forumAuthorName(t.author) === FORUM_TEAM_NAME
              ? { "@type": "Organization", name: FORUM_TEAM_NAME, url: SITE_URL }
              : { "@type": "Person", name: t.author.displayName },
          interactionStatistic: {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/CommentAction",
            userInteractionCount: publicReplies.length,
          },
          comment: publicReplies.slice(0, 50).map((r) => ({
            "@type": "Comment",
            text: plain(r.body, 1000),
            datePublished: r.createdAt.toISOString(),
            author:
              forumAuthorName(r.author) === FORUM_TEAM_NAME
                ? { "@type": "Organization", name: FORUM_TEAM_NAME, url: SITE_URL }
                : { "@type": "Person", name: r.author.displayName },
          })),
        }
      : null;

  return (
    <div className="flex flex-col">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <div className="bg-background/90 sticky top-14 z-10 flex items-center gap-4 border-b px-4 py-2.5 backdrop-blur lg:top-0">
        <Link
          href="/comunidad"
          aria-label="Volver a la Comunidad"
          className="hover:bg-muted -ml-2 inline-flex size-9 items-center justify-center rounded-full"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <p className="font-semibold">Publicación</p>
      </div>

      {t.status === "HIDDEN" && (
        <p className="bg-danger-soft px-4 py-3 text-sm">
          La bajaste: no la ve nadie más que vos.
          {t.hiddenReason && ` Motivo: ${t.hiddenReason}`}
        </p>
      )}

      <article className="flex flex-col gap-4 border-b px-4 pt-4 pb-2">
        <div className="flex items-center gap-3">
          <AuthorAvatar author={t.author} card={cards.get(t.author.id)} size={48} />
          <AuthorLine author={t.author} card={cards.get(t.author.id)} date={t.createdAt} />
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="bg-primary-soft text-primary rounded-full px-2.5 py-0.5">
            {FORUM_KIND_LABEL[t.kind]}
          </span>
          <Link
            href={`/comunidad?categoria=${encodeURIComponent(t.category)}`}
            className="text-muted-foreground hover:text-foreground rounded-full border px-2.5 py-0.5"
          >
            {t.category}
          </Link>
          {t.visibility === "COLLEAGUES" && (
            <span className="text-muted-foreground rounded-full border px-2.5 py-0.5">
              <Lock className="mr-1 inline size-3" aria-hidden />
              Solo colegas
            </span>
          )}
        </div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight">{t.title}</h1>
        <div className="text-[16px] leading-relaxed">
          <MarkdownView source={t.body} links />
        </div>
        <Attachments files={t.attachments} tall />
        <p className="text-muted-foreground border-b pb-3 text-sm">
          <time dateTime={t.createdAt.toISOString()}>{formatDateTime(t.createdAt)}</time>
        </p>
        <div className="-ml-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <a
            href="#responder"
            className="text-muted-foreground hover:text-primary hover:bg-primary-soft inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-xs"
          >
            <MessageCircle className="size-4" aria-hidden />
            {publicReplies.length === 0
              ? "Responder"
              : publicReplies.length === 1
                ? "1 respuesta"
                : `${publicReplies.length} respuestas`}
          </a>
          {t.visibility === "PUBLIC" && t.status === "PUBLISHED" && (
            <ShareButton path={`/comunidad/${t.slug}`} title={t.title} />
          )}
          <span className="ml-auto flex flex-wrap items-center gap-4">
            {myProId === t.author.id && <DeleteMineButton target="thread" id={t.id} />}
            {v.kind !== "anon" && myProId !== t.author.id && t.status === "PUBLISHED" && (
              <ReportButton threadId={t.id} />
            )}
            {isAdmin && <ModerateButton target="thread" id={t.id} hidden={t.status === "HIDDEN"} />}
          </span>
        </div>
      </article>

      <section id="responder" aria-label="Responder" className="scroll-mt-28 border-b px-4 py-4">
        {canReply ? (
          <ReplyForm threadId={t.id} needsRules={needsRules} googleEnabled={googleEnabled} />
        ) : v.kind === "anon" && t.status === "PUBLISHED" ? (
          <ReplyForm
            threadId={t.id}
            needsRules={false}
            account="anon"
            googleEnabled={googleEnabled}
          />
        ) : v.kind === "patient" ? (
          <p className="text-muted-foreground text-sm">
            Responder es para profesionales. Si querés hablar de algo tuyo, tu psicóloga o tu
            psicólogo es la mejor persona.
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">No se puede responder esta publicación.</p>
        )}
      </section>

      <section aria-labelledby="replies-title">
        <h2 id="replies-title" className="sr-only">
          Respuestas
        </h2>
        {replies.length === 0 ? (
          <p className="text-muted-foreground px-4 py-8 text-center text-sm">
            Todavía no hay respuestas. ¡Sumá la primera!
          </p>
        ) : (
          <ol className="flex flex-col">
            {replies.map((r) => {
              const hidden = r.status === "HIDDEN";
              const card = cards.get(r.author.id);
              return (
                <li
                  key={r.id}
                  id={`r-${r.id}`}
                  className={cn("flex gap-3 border-b px-4 py-4", hidden && "opacity-60")}
                >
                  <AuthorAvatar author={r.author} card={card} size={40} />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <AuthorLine
                      author={r.author}
                      card={card}
                      date={r.createdAt}
                      extra={
                        <>
                          {r.author.id === t.author.id && (
                            <span className="text-muted-foreground rounded-full border px-2 py-0.5 text-[11px]">
                              Autora
                            </span>
                          )}
                          {hidden && (
                            <span className="text-danger text-xs">Bajada (solo la ves vos)</span>
                          )}
                        </>
                      }
                    />
                    <div className="text-[15px] leading-relaxed">
                      <MarkdownView source={r.body} links />
                    </div>
                    <Attachments files={r.attachments} />
                    <div className="flex flex-wrap items-center gap-4">
                      {myProId === r.author.id && <DeleteMineButton target="reply" id={r.id} />}
                      {v.kind !== "anon" && myProId !== r.author.id && !hidden && (
                        <ReportButton replyId={r.id} />
                      )}
                      {isAdmin && <ModerateButton target="reply" id={r.id} hidden={hidden} />}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
