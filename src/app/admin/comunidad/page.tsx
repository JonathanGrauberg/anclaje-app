import { Flag, Library } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ModerateButton } from "@/app/comunidad/forum-client";
import { ItemLink } from "@/app/pro/comunidad/community-client";
import { MarkdownView } from "@/components/markdown-view";
import { Badge, EmptyState, PageHeader } from "@/components/ui/misc";
import { formatDate, formatDateTime } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { FORUM_KIND_LABEL } from "@/lib/validation/forum";
import { DismissReportButton } from "./forum-admin-client";
import { ReviewButtons } from "./review-client";

export const metadata: Metadata = { title: "Comunidad" };

const KIND_LABEL = { PDF: "PDF", IMAGE: "Imagen", LINK: "Link", TEXT: "Texto" } as const;
const STATUS = {
  PENDING: "En revisión",
  APPROVED: "Publicado",
  REJECTED: "No publicado",
} as const;

/**
 * Comunidad: el foro público (se publica al instante; acá ves reportes y lo último, y podés bajar
 * lo que no corresponda) y la biblioteca colaborativa (aprobar o devolver con un comentario).
 */
export default async function AdminCommunityPage() {
  await requireAdmin();
  const [reports, threads, pending, recent] = await Promise.all([
    prisma.forumReport.findMany({
      where: { resolvedAt: null },
      orderBy: { createdAt: "asc" },
      take: 100,
      include: {
        reporter: { select: { name: true } },
        thread: { select: { id: true, slug: true, title: true, body: true, status: true } },
        reply: {
          select: {
            id: true,
            body: true,
            status: true,
            thread: { select: { slug: true, title: true } },
          },
        },
      },
    }),
    prisma.forumThread.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        slug: true,
        kind: true,
        title: true,
        status: true,
        visibility: true,
        replyCount: true,
        createdAt: true,
        author: { select: { displayName: true } },
      },
    }),
    prisma.communityItem.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: { author: { select: { displayName: true, user: { select: { email: true } } } } },
    }),
    prisma.communityItem.findMany({
      where: { status: { not: "PENDING" } },
      orderBy: { reviewedAt: "desc" },
      take: 30,
      include: { author: { select: { displayName: true } } },
    }),
  ]);

  return (
    <>
      <PageHeader
        title="Comunidad"
        description="El foro se publica al instante: acá ves los reportes y lo último que se publicó, y podés bajar lo que no corresponda."
        action={
          <Link href="/comunidad" className="text-primary text-sm font-medium underline">
            Ver el foro
          </Link>
        }
      />

      <section aria-labelledby="rep-title" className="flex flex-col gap-3">
        <h2 id="rep-title" className="text-lg font-semibold">
          Reportes ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <EmptyState icon={<Flag />} title="No hay reportes" />
        ) : (
          <ul className="flex flex-col gap-3">
            {reports.map((r) => {
              const isThread = !!r.thread;
              const slug = r.thread?.slug ?? r.reply?.thread.slug;
              const title = r.thread?.title ?? r.reply?.thread.title;
              const body = r.thread?.body ?? r.reply?.body ?? "";
              const hidden = (r.thread?.status ?? r.reply?.status) === "HIDDEN";
              const targetId = r.thread?.id ?? r.reply?.id;
              return (
                <li key={r.id} className="bg-card flex flex-col gap-2 rounded-2xl border p-5">
                  <p className="text-sm">
                    <span className="font-medium">{r.reporter.name}</span> reportó{" "}
                    {isThread ? "la publicación" : "una respuesta en"}{" "}
                    <Link href={`/comunidad/${slug}`} className="text-primary underline">
                      {title}
                    </Link>{" "}
                    <span className="text-muted-foreground">· {formatDateTime(r.createdAt)}</span>
                  </p>
                  <p className="bg-sun-soft rounded-xl px-3 py-2 text-sm">
                    <span className="font-medium">Motivo:</span> {r.reason}
                  </p>
                  <p className="text-muted-foreground line-clamp-4 text-sm whitespace-pre-wrap">
                    {body}
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    {targetId && (
                      <ModerateButton
                        target={isThread ? "thread" : "reply"}
                        id={targetId}
                        hidden={hidden}
                      />
                    )}
                    <DismissReportButton id={r.id} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="threads-title" className="mt-10 flex flex-col gap-3">
        <h2 id="threads-title" className="text-lg font-semibold">
          Lo último del foro
        </h2>
        {threads.length === 0 ? (
          <p className="text-muted-foreground text-sm">Todavía no se publicó nada.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {threads.map((t) => (
              <li
                key={t.id}
                className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm"
              >
                <span className="min-w-0">
                  <Link href={`/comunidad/${t.slug}`} className="font-medium hover:underline">
                    {t.title}
                  </Link>{" "}
                  <span className="text-muted-foreground">
                    · {FORUM_KIND_LABEL[t.kind]} · {t.author.displayName} ·{" "}
                    {formatDate(t.createdAt)} · {t.replyCount} resp.
                    {t.visibility === "COLLEAGUES" && " · Solo colegas"}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  {t.status === "HIDDEN" && (
                    <Badge className="bg-danger-soft text-danger">Bajada</Badge>
                  )}
                  <ModerateButton target="thread" id={t.id} hidden={t.status === "HIDDEN"} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <h2 className="mt-12 text-xl font-semibold tracking-tight">Biblioteca colaborativa</h2>
      <p className="text-muted-foreground mb-3 text-sm">
        Material que proponen las profesionales para la Biblioteca. Se publica para todas recién
        cuando lo aprobás.
      </p>
      <section aria-labelledby="pend-title" className="flex flex-col gap-3">
        <h3 id="pend-title" className="text-lg font-semibold">
          Para revisar ({pending.length})
        </h3>
        {pending.length === 0 ? (
          <EmptyState icon={<Library />} title="No hay nada pendiente" />
        ) : (
          <ul className="flex flex-col gap-3">
            {pending.map((it) => (
              <li key={it.id} className="bg-card flex flex-col gap-3 rounded-2xl border p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{KIND_LABEL[it.kind]}</Badge>
                  {it.category && <Badge className="bg-transparent">{it.category}</Badge>}
                </div>
                <h3 className="text-lg font-semibold">{it.title}</h3>
                <p className="text-muted-foreground text-sm">
                  {it.author.displayName} ({it.author.user.email}) · {formatDate(it.createdAt)}
                </p>
                {it.summary && <p className="text-sm whitespace-pre-wrap">{it.summary}</p>}
                {it.source && (
                  <p className="text-sm">
                    <span className="font-medium">Fuente:</span> {it.source}
                  </p>
                )}
                {it.kind === "LINK" && it.url && (
                  <p className="text-sm break-all">
                    <span className="font-medium">Link:</span> {it.url}
                  </p>
                )}
                {it.kind === "TEXT" && it.bodyText && (
                  <div className="rounded-xl border p-3">
                    <MarkdownView source={it.bodyText} />
                  </div>
                )}
                {it.tags.length > 0 && (
                  <p className="text-muted-foreground text-xs">
                    {it.tags.map((t) => `#${t}`).join(" ")}
                  </p>
                )}
                <div className="flex flex-wrap items-start gap-2">
                  <ItemLink kind={it.kind} url={it.url} storageKey={it.storageKey} />
                </div>
                <ReviewButtons id={it.id} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {recent.length > 0 && (
        <section aria-labelledby="rec-title" className="mt-10 flex flex-col gap-3">
          <h3 id="rec-title" className="text-lg font-semibold">
            Revisados
          </h3>
          <ul className="flex flex-col gap-2">
            {recent.map((it) => (
              <li
                key={it.id}
                className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm"
              >
                <span>
                  <span className="font-medium">{it.title}</span>{" "}
                  <span className="text-muted-foreground">
                    · {it.author.displayName}
                    {it.reviewedAt && ` · ${formatDate(it.reviewedAt)}`}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <Badge>{STATUS[it.status]}</Badge>
                  {it.status === "APPROVED" && <ReviewButtons id={it.id} compact />}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
