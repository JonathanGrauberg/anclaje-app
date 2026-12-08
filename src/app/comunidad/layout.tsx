import { BookOpen, Search } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { BottomNav, SidebarNav } from "@/components/community/community-nav";
import { TeamAvatar } from "@/components/community/post-author";
import { Logo } from "@/components/logo";
import { TherapyFab } from "@/components/therapy-fab";
import { prisma } from "@/lib/db";
import { FORUM_TEAM_NAME, forumCanPost, getForumViewer } from "@/lib/forum";
import { avatarUrl } from "@/lib/public-profile";
import { homeForRole } from "@/lib/session";
import { FORUM_CATEGORIES } from "@/lib/validation/forum";

// Comunidad con forma de red social: barra lateral en PC, barra de abajo en el celular.
// La lee cualquiera; publica quien tenga cuenta profesional (y sin cuenta se puede escribir: al
// publicar le pedimos ingresar, sin perder el texto).

export default async function CommunityLayout({ children }: LayoutProps<"/comunidad">) {
  const v = await getForumViewer();
  const canPost = forumCanPost(v) || v.kind === "anon";
  const panel =
    v.kind === "anon"
      ? null
      : homeForRole(
          v.kind === "patient" ? "PATIENT" : v.kind === "admin" ? "ADMIN" : "PROFESSIONAL",
        );
  const me =
    v.kind === "pro" || (v.kind === "admin" && v.professionalId)
      ? await prisma.professionalProfile.findUnique({
          where: { id: v.professionalId! },
          select: { displayName: true, photoKey: true, publicProfile: true, headline: true },
        })
      : null;
  const myName = v.kind === "admin" ? FORUM_TEAM_NAME : me?.displayName;

  const account =
    v.kind === "anon" ? (
      <div className="bg-card flex flex-col gap-2 rounded-2xl border p-4 text-sm">
        <p className="font-semibold">¿Sos psicóloga o psicólogo?</p>
        <p className="text-muted-foreground text-xs">
          Sumate gratis para preguntar, responder y compartir material.
        </p>
        <Link
          href="/registrarse?tipo=profesional&next=/comunidad"
          className="bg-primary text-primary-foreground mt-1 rounded-full px-4 py-2 text-center font-semibold hover:brightness-110"
        >
          Crear cuenta
        </Link>
        <Link
          href="/ingresar?next=/comunidad"
          className="hover:bg-muted rounded-full border px-4 py-2 text-center font-medium"
        >
          Ingresar
        </Link>
      </div>
    ) : myName ? (
      <div className="flex items-center gap-3 rounded-full px-2 py-2">
        {v.kind === "admin" ? (
          <TeamAvatar size={40} />
        ) : (
          <Avatar name={myName} url={me?.publicProfile ? avatarUrl(me.photoKey) : null} size={40} />
        )}
        <div className="min-w-0 text-sm leading-tight">
          <p className="truncate font-semibold">{myName}</p>
          <p className="text-muted-foreground truncate text-xs">
            {v.kind === "admin" ? "Administración" : (me?.headline ?? "Profesional")}
          </p>
        </div>
      </div>
    ) : null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1240px] flex-1">
      {/* Barra lateral (PC) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 overflow-y-auto px-3 py-5 lg:flex">
        <Link href="/" aria-label="Anclaje, inicio" className="px-3">
          <Logo withText />
        </Link>
        <SidebarNav panel={panel} canPost={canPost} />
        <div className="mt-auto">{account}</div>
      </aside>

      {/* Columna central */}
      <div className="flex min-w-0 flex-1 flex-col lg:border-x xl:max-w-[640px]">
        <header className="bg-background/90 sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur lg:hidden">
          <Link href="/" aria-label="Anclaje, inicio">
            <Logo withText className="size-7" />
          </Link>
          <Link href="/comunidad" className="font-semibold">
            Comunidad
          </Link>
          {v.kind === "anon" ? (
            <Link
              href="/ingresar?next=/comunidad"
              className="text-primary rounded-full border px-3 py-1.5 text-sm font-semibold"
            >
              Ingresar
            </Link>
          ) : myName ? (
            <Link href={panel ?? "/pro"} aria-label="Mi panel">
              {v.kind === "admin" ? (
                <TeamAvatar size={32} />
              ) : (
                <Avatar
                  name={myName}
                  url={me?.publicProfile ? avatarUrl(me.photoKey) : null}
                  size={32}
                />
              )}
            </Link>
          ) : (
            <span className="w-8" />
          )}
        </header>
        <main className="flex-1 pb-28 lg:pb-10">{children}</main>
        {v.kind === "anon" && <TherapyFab aboveNav />}
        <footer className="text-muted-foreground border-t px-4 pt-5 pb-28 text-center text-xs lg:pb-6 xl:hidden">
          <FooterText />
        </footer>
      </div>

      {/* Columna derecha (PC ancha) */}
      <aside className="sticky top-0 hidden h-dvh w-80 shrink-0 flex-col gap-5 overflow-y-auto px-6 py-5 xl:flex">
        <form action="/comunidad" role="search" className="relative">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
            aria-hidden
          />
          <input
            name="q"
            placeholder="Buscar en la Comunidad"
            aria-label="Buscar en la Comunidad"
            className="bg-muted focus-visible:ring-ring w-full rounded-full py-2.5 pr-4 pl-10 text-sm focus-visible:ring-2 focus-visible:outline-none"
          />
        </form>
        <section aria-labelledby="cats" className="rounded-2xl border p-4">
          <h2 id="cats" className="mb-2 font-semibold">
            Temas
          </h2>
          <ul className="flex flex-wrap gap-1.5">
            {FORUM_CATEGORIES.map((c) => (
              <li key={c}>
                <Link
                  href={`/comunidad?categoria=${encodeURIComponent(c)}`}
                  className="bg-muted/60 hover:bg-muted inline-block rounded-full px-3 py-1 text-xs font-medium"
                >
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <Link
          href="/recursos"
          className="from-primary-soft to-sun-soft/70 flex flex-col gap-1 rounded-2xl border bg-gradient-to-br p-4 hover:brightness-[1.02]"
        >
          <span className="text-primary inline-flex items-center gap-2 text-sm font-semibold">
            <BookOpen className="size-4" aria-hidden /> Recursos gratis
          </span>
          <span className="text-sm">
            Imprimibles para el consultorio: diario de emociones, registro de pensamientos, semáforo
            y más.
          </span>
        </Link>
        <footer className="text-muted-foreground mt-auto text-xs">
          <FooterText />
        </footer>
      </aside>

      <BottomNav panel={panel} canPost={canPost} />
    </div>
  );
}

function FooterText() {
  return (
    <>
      <p>
        Comunidad de{" "}
        <Link href="/" className="text-primary underline-offset-4 hover:underline">
          Anclaje
        </Link>
        , un espacio entre colegas de la psicología. No es un servicio de atención ni de urgencias:
        si estás en peligro, llamá al 911 o al 0800-345-1435 (gratis, todo el país).
      </p>
      <p className="mt-1">
        <Link href="/comunidad/reglas" className="underline-offset-4 hover:underline">
          Reglas de la Comunidad
        </Link>{" "}
        ·{" "}
        <Link href="/recursos" className="underline-offset-4 hover:underline">
          Recursos
        </Link>
      </p>
    </>
  );
}
