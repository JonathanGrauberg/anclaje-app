import { PenLine } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { getForumViewer } from "@/lib/forum";
import { homeForRole } from "@/lib/session";

// Foro público de la Comunidad: lo lee cualquiera, publica quien tenga cuenta profesional.

export default async function CommunityLayout({ children }: LayoutProps<"/comunidad">) {
  const v = await getForumViewer();
  const canPost = v.kind === "pro" || (v.kind === "admin" && !!v.professionalId);
  const panel =
    v.kind === "anon"
      ? null
      : homeForRole(
          v.kind === "patient" ? "PATIENT" : v.kind === "admin" ? "ADMIN" : "PROFESSIONAL",
        );

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="bg-background/90 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" aria-label="Anclaje, inicio">
              <Logo withText />
            </Link>
            <span className="text-muted-foreground hidden sm:inline" aria-hidden>
              /
            </span>
            <Link href="/comunidad" className="hidden font-semibold hover:underline sm:inline">
              Comunidad
            </Link>
          </div>
          <nav aria-label="Cuenta" className="flex items-center gap-2">
            <Link
              href="/recursos"
              className="text-muted-foreground hover:text-foreground hidden rounded-full px-3 py-2 text-sm font-medium sm:block"
            >
              Recursos
            </Link>
            {panel && (
              <Link
                href={panel}
                className="text-muted-foreground hover:text-foreground hidden rounded-full px-3 py-2 text-sm font-medium sm:block"
              >
                Mi panel
              </Link>
            )}
            {canPost || v.kind === "anon" ? (
              <Link
                href={canPost ? "/comunidad/nueva" : "/ingresar?next=/comunidad/nueva"}
                className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-sm hover:brightness-110"
              >
                <PenLine className="size-4" aria-hidden />
                Publicar
              </Link>
            ) : null}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-5 sm:py-8">{children}</main>

      <footer className="text-muted-foreground border-t px-4 py-6 text-center text-xs">
        <p>
          Comunidad de{" "}
          <Link href="/" className="text-primary underline-offset-4 hover:underline">
            Anclaje
          </Link>
          , un espacio entre colegas de la psicología. No es un servicio de atención ni de
          urgencias: si estás en peligro, llamá al 911 o al 0800-345-1435 (gratis, todo el país).
        </p>
        <p className="mt-1">
          <Link href="/comunidad/reglas" className="underline-offset-4 hover:underline">
            Reglas de la Comunidad
          </Link>
        </p>
      </footer>
    </div>
  );
}
