import Link from "next/link";
import { Logo } from "@/components/logo";

/** Marco común de /privacidad y /terminos: texto largo, legible y con índice. */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: { id: string; title: string; body: React.ReactNode }[];
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-background/90 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <Link href="/" aria-label="Anclaje, inicio">
            <Logo withText />
          </Link>
          <nav aria-label="Legales" className="flex gap-4 text-sm">
            <Link href="/privacidad" className="hover:underline">
              Privacidad
            </Link>
            <Link href="/terminos" className="hover:underline">
              Términos
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:px-5">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="text-muted-foreground text-sm">Última actualización: {updated}</p>
          <div className="text-muted-foreground flex flex-col gap-3 text-lg leading-relaxed">
            {intro}
          </div>
        </div>
        <nav aria-label="Contenido" className="bg-card rounded-2xl border p-5">
          <p className="mb-2 text-sm font-semibold">Contenido</p>
          <ol className="grid list-decimal gap-1 pl-5 text-sm sm:grid-cols-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:underline">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className="flex scroll-mt-20 flex-col gap-3">
            <h2 className="text-xl font-semibold">
              {i + 1}. {s.title}
            </h2>
            <div className="flex flex-col gap-3 leading-relaxed [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
              {s.body}
            </div>
          </section>
        ))}
      </main>
      <footer className="text-muted-foreground border-t px-4 py-6 text-center text-xs">
        Anclaje no es un servicio de urgencias. Si estás en peligro, llamá al 911. Para hablar con
        alguien: 135 (CABA y GBA) o 0800-345-1435 (todo el país), gratis las 24 horas.
      </footer>
    </div>
  );
}
