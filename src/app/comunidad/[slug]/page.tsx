import { ArrowLeft, Download, FileText, Lock, MessageSquare } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MarkdownView } from "@/components/markdown-view";
import { Badge } from "@/components/ui/misc";
import { formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import {
  authorProfileSlugs,
  FORUM_TEAM_NAME,
  forumAuthorName,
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
      author: { select: { id: true, displayName: true, user: { select: { role: true } } } },
      attachments: {
        orderBy: { createdAt: "asc" },
        select: { id: true, storageKey: true, fileName: true, sizeBytes: true },
      },
      replies: {
        orderBy: { createdAt: "asc" },
        take: 500,
        include: {
          author: { select: { id: true, displayName: true, user: { select: { role: true } } } },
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

type Author = { id: string; displayName: string; user: { role: string } };

/** Nombre de la autora, con link a su perfil público si lo tiene activo. El admin firma como equipo. */
function AuthorName({ author, profiles }: { author: Author; profiles: Map<string, string> }) {
  const name = forumAuthorName(author);
  if (name === FORUM_TEAM_NAME)
    return (
      <span className="text-foreground font-medium">
        {name} <Badge className="bg-primary-soft text-primary ml-1">Equipo</Badge>
      </span>
    );
  const s = profiles.get(author.id);
  return s ? (
    <Link href={`/profesionales/${s}`} className="text-foreground font-medium hover:underline">
      {name}
    </Link>
  ) : (
    <span className="text-foreground font-medium">{name}</span>
  );
}

type Attachment = { id: string; storageKey: string; fileName: string; sizeBytes: number };

/** PDFs adjuntos: se descargan por /api/files, con la misma visibilidad que el hilo. */
function Attachments({ files }: { files: Attachment[] }) {
  if (!files.length) return null;
  return (
    <ul className="flex flex-col gap-2" aria-label="Archivos adjuntos">
      {files.map((f) => (
        <li key={f.id}>
          <a
            href={`/api/files/${f.storageKey}`}
            download={f.fileName}
            className="bg-muted/50 hover:bg-muted flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm"
          >
            <FileText className="text-primary size-5 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1 truncate font-medium">{f.fileName}</span>
            <span className="text-muted-foreground text-xs">
              PDF ·{" "}
              {f.sizeBytes < 1024 * 1024
                ? `${Math.max(1, Math.round(f.sizeBytes / 1024))} KB`
                : `${(f.sizeBytes / 1024 / 1024).toFixed(1)} MB`}
            </span>
            <Download className="text-muted-foreground size-4" aria-hidden />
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
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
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
  const canReply = t.status === "PUBLISHED" && !!myProId && !(v.kind === "pro" && v.blocked);
  const needsRules = (v.kind === "pro" || v.kind === "admin") && !v.rulesAt;
  const replies = t.replies.filter((r) => r.status === "PUBLISHED" || isAdmin);
  const profiles = await authorProfileSlugs([t.author.id, ...replies.map((r) => r.author.id)]);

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
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <Link
        href="/comunidad"
        className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden /> Comunidad
      </Link>

      {t.status === "HIDDEN" && (
        <p className="bg-danger-soft rounded-2xl p-4 text-sm">
          La bajaste: no la ve nadie más que vos.
          {t.hiddenReason && ` Motivo: ${t.hiddenReason}`}
        </p>
      )}

      <article className="bg-card flex flex-col gap-4 rounded-3xl border p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-primary-soft text-primary">{FORUM_KIND_LABEL[t.kind]}</Badge>
          <Link href={`/comunidad?categoria=${encodeURIComponent(t.category)}`}>
            <Badge className="hover:bg-muted bg-transparent">{t.category}</Badge>
          </Link>
          {t.visibility === "COLLEAGUES" && (
            <Badge className="bg-transparent">
              <Lock className="mr-1 inline size-3" aria-hidden />
              Solo colegas
            </Badge>
          )}
        </div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl">{t.title}</h1>
        <p className="text-muted-foreground text-sm">
          <AuthorName author={t.author} profiles={profiles} /> · {formatDateTime(t.createdAt)}
        </p>
        <MarkdownView source={t.body} links />
        <Attachments files={t.attachments} />
        <div className="flex flex-wrap items-center gap-4 border-t pt-3">
          {myProId === t.author.id && <DeleteMineButton target="thread" id={t.id} />}
          {v.kind !== "anon" && myProId !== t.author.id && t.status === "PUBLISHED" && (
            <ReportButton threadId={t.id} />
          )}
          {isAdmin && <ModerateButton target="thread" id={t.id} hidden={t.status === "HIDDEN"} />}
        </div>
      </article>

      <section aria-labelledby="replies-title" className="flex flex-col gap-3">
        <h2 id="replies-title" className="flex items-center gap-2 text-lg font-semibold">
          <MessageSquare className="size-5" aria-hidden />
          {publicReplies.length === 0
            ? "Todavía no hay respuestas"
            : publicReplies.length === 1
              ? "1 respuesta"
              : `${publicReplies.length} respuestas`}
        </h2>
        {replies.length > 0 && (
          <ol className="flex flex-col gap-3">
            {replies.map((r) => {
              const hidden = r.status === "HIDDEN";
              return (
                <li
                  key={r.id}
                  id={`r-${r.id}`}
                  className={cn(
                    "bg-card flex flex-col gap-2 rounded-2xl border p-5",
                    hidden && "border-dashed opacity-60",
                  )}
                >
                  <p className="text-muted-foreground text-sm">
                    <AuthorName author={r.author} profiles={profiles} />
                    {r.author.id === t.author.id && (
                      <Badge className="ml-2 bg-transparent">Autora de la publicación</Badge>
                    )}{" "}
                    · {formatDateTime(r.createdAt)}
                    {hidden && " · Bajada (solo la ves vos)"}
                  </p>
                  <MarkdownView source={r.body} links />
                  <Attachments files={r.attachments} />
                  <div className="flex flex-wrap items-center gap-4">
                    {myProId === r.author.id && <DeleteMineButton target="reply" id={r.id} />}
                    {v.kind !== "anon" && myProId !== r.author.id && !hidden && (
                      <ReportButton replyId={r.id} />
                    )}
                    {isAdmin && <ModerateButton target="reply" id={r.id} hidden={hidden} />}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="bg-card rounded-3xl border p-6">
        {canReply ? (
          <ReplyForm threadId={t.id} needsRules={needsRules} />
        ) : v.kind === "anon" ? (
          <p className="text-sm">
            Para responder,{" "}
            <Link
              href={`/ingresar?next=${encodeURIComponent(`/comunidad/${t.slug}`)}`}
              className="text-primary font-medium underline"
            >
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
        ) : v.kind === "patient" ? (
          <p className="text-muted-foreground text-sm">
            Responder es para profesionales. Si querés hablar de algo tuyo, tu psicóloga o tu
            psicólogo es la mejor persona.
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">No se puede responder esta publicación.</p>
        )}
      </section>
    </div>
  );
}
