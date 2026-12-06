import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getForumViewer } from "@/lib/forum";
import { NewThreadForm } from "../forum-client";

export const metadata: Metadata = { title: "Publicar en la Comunidad", robots: { index: false } };

export default async function NewThreadPage() {
  const v = await getForumViewer();
  if (v.kind === "anon") redirect("/ingresar?next=/comunidad/nueva");
  const canPost = (v.kind === "pro" && !v.blocked) || (v.kind === "admin" && !!v.professionalId);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Publicar en la Comunidad</h1>
        <p className="text-muted-foreground mt-1">
          Se publica al instante. Podés borrarla cuando quieras.
        </p>
      </div>
      {canPost ? (
        <div className="bg-card rounded-3xl border p-6 sm:p-8">
          <NewThreadForm needsRules={!v.rulesAt} />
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
