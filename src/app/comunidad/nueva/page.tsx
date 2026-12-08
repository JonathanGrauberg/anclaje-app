import type { Metadata } from "next";
import Link from "next/link";
import { googleEnabled } from "@/lib/auth";
import { forumCanPost, getForumViewer } from "@/lib/forum";
import { FORUM_KIND_SLUG, FORUM_KINDS } from "@/lib/validation/forum";
import { NewThreadForm } from "../forum-client";

export const metadata: Metadata = { title: "Publicar en la Comunidad", robots: { index: false } };

export default async function NewThreadPage({ searchParams }: PageProps<"/comunidad/nueva">) {
  const tipo = (await searchParams).tipo;
  const initialKind = FORUM_KINDS.find((k) => FORUM_KIND_SLUG[k] === tipo);
  const v = await getForumViewer();
  const canPost = forumCanPost(v);

  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Publicar en la Comunidad</h1>
        <p className="text-muted-foreground mt-1">
          Se publica al instante. Podés borrarla cuando quieras.
        </p>
      </div>
      {canPost || v.kind === "anon" ? (
        <div className="bg-card rounded-3xl border p-6 sm:p-8">
          <NewThreadForm
            needsRules={v.kind !== "patient" && v.kind !== "anon" && !v.rulesAt}
            account={canPost ? "pro" : "anon"}
            googleEnabled={googleEnabled}
            initialKind={initialKind}
          />
        </div>
      ) : (
        <p className="bg-card rounded-3xl border p-6">
          Publicar es para profesionales.{" "}
          <Link href="/comunidad" className="text-primary font-medium underline">
            Volver a la Comunidad
          </Link>
        </p>
      )}
    </div>
  );
}
