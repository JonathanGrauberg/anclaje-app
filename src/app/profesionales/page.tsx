import { BadgeCheck, Building2, MapPin, Search, ShieldCheck, Video, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Logo } from "@/components/logo";
import { Input, Label } from "@/components/ui/input";
import { filterProfiles, parseFilters, provincesIn } from "@/lib/directory";
import { jurisdictionName } from "@/lib/licenses";
import { avatarUrl, directoryProfiles, type DirectoryProfile } from "@/lib/public-profile";
import { getSession, homeForRole, type Role } from "@/lib/session";

// Listado público de profesionales («Terapia online»): solo las que activaron su perfil público,
// con la matrícula verificada y acceso al panel (mismas reglas que /profesionales/[slug]). Los
// filtros van por la URL y se aplican en el servidor.

// Pensado para búsquedas como «psicólogos online Argentina» o «buscador de psicólogos».
const TITLE = "Psicólogos online en Argentina: buscador de psicólogas y psicólogos | Anclaje";
const DESCRIPTION =
  "Buscador de psicólogas y psicólogos con matrícula verificada en toda Argentina. Terapia online o presencial: filtrá por provincia u obra social y pedí turno directo.";

/** Preguntas frecuentes: se ven en la página y van como FAQPage para buscadores y asistentes. */
const FAQ: [string, string][] = [
  [
    "¿Cómo elijo psicóloga o psicólogo?",
    "Mirá su perfil: cómo trabaja, con qué temas y edades, si atiende online o presencial y por qué obra social. El vínculo es muy importante, así que está bien hacer una primera consulta y ver cómo te sentís.",
  ],
  [
    "¿La terapia online funciona?",
    "Para muchos motivos de consulta funciona muy bien. Necesitás un lugar privado, auriculares y buena conexión. Si preferís el consultorio, filtrá por modalidad presencial.",
  ],
  [
    "¿Cómo sé que tiene matrícula?",
    "Anclaje verifica la matrícula profesional de cada psicóloga y psicólogo antes de mostrar su perfil en este buscador.",
  ],
  [
    "¿Atienden por obra social o prepaga?",
    "Depende de cada profesional. Podés filtrar por obra social y, ante la duda, consultarlo al pedir turno.",
  ],
  [
    "¿Cómo pido un turno?",
    "Entrá al perfil y completá el pedido de turno. Le llega directo a la profesional, que te contesta para coordinar.",
  ],
  [
    "¿Y si es una urgencia?",
    "Este buscador no es un servicio de urgencias. Si estás en peligro, llamá al 911. Para hablar con alguien: 135 (CABA y GBA) o 0800-345-1435 (todo el país), gratis y las 24 horas.",
  ],
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/profesionales" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Anclaje",
    url: "/profesionales",
    title: "Encontrá tu psicóloga o psicólogo · Anclaje",
    description: "Profesionales con matrícula verificada. Online o presencial.",
  },
};

const select = "border-input bg-card h-12 w-full rounded-xl border px-3 text-base";

const place = (p: DirectoryProfile) =>
  [p.city, jurisdictionName(p.province)].filter(Boolean).join(", ") || null;

function ProfileCard({ p }: { p: DirectoryProfile }) {
  const where = place(p);
  const topics = [...p.approaches, ...p.audiences];
  return (
    <li>
      <Link
        href={`/profesionales/${p.slug}`}
        className="bg-card group hover:border-primary/50 focus-visible:ring-ring/40 flex h-full flex-col gap-4 rounded-3xl border p-5 transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:outline-none"
      >
        <div className="flex items-center gap-4">
          <Avatar name={p.displayName} url={avatarUrl(p.photoKey)} size={72} />
          <div className="min-w-0">
            <h2 className="text-lg leading-tight font-semibold group-hover:underline">
              {p.displayName}
            </h2>
            {p.headline && (
              <p className="text-muted-foreground mt-0.5 line-clamp-2 text-sm">{p.headline}</p>
            )}
            <p className="text-primary mt-1 flex items-center gap-1 text-xs font-medium">
              <BadgeCheck className="size-4 shrink-0" aria-hidden />
              Matrícula verificada
            </p>
          </div>
        </div>

        <ul className="flex flex-wrap gap-1.5 text-xs font-medium" aria-label="Modalidad">
          {p.online && (
            <li className="bg-primary-soft text-primary flex items-center gap-1 rounded-full px-2.5 py-1">
              <Video className="size-3.5" aria-hidden /> Online
            </li>
          )}
          {p.inPerson && (
            <li className="bg-sun-soft flex items-center gap-1 rounded-full px-2.5 py-1">
              <Building2 className="size-3.5" aria-hidden /> Presencial
            </li>
          )}
        </ul>

        {topics.length > 0 && (
          <p className="text-sm">
            {topics.slice(0, 4).join(" · ")}
            {topics.length > 4 && (
              <span className="text-muted-foreground"> y {topics.length - 4} más</span>
            )}
          </p>
        )}

        <div className="text-muted-foreground mt-auto flex flex-col gap-1 text-sm">
          {where && (
            <p className="flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0" aria-hidden /> {where}
            </p>
          )}
          {p.coverage && <p className="line-clamp-1">Cobertura: {p.coverage}</p>}
        </div>

        <span className="bg-primary text-primary-foreground inline-flex h-11 items-center justify-center rounded-full text-sm font-semibold">
          {p.acceptsRequests ? "Ver perfil y pedir turno" : "Ver perfil"}
        </span>
      </Link>
    </li>
  );
}

export default async function DirectoryPage({ searchParams }: PageProps<"/profesionales">) {
  const [all, filters, session] = await Promise.all([
    directoryProfiles(),
    searchParams.then(parseFilters),
    getSession(),
  ]);
  const panel = session ? homeForRole((session.user.role ?? "PATIENT") as Role) : null;
  const shown = filterProfiles(all, filters);
  const provinces = provincesIn(all).sort((a, b) =>
    (jurisdictionName(a) ?? a).localeCompare(jurisdictionName(b) ?? b, "es"),
  );
  const filtered = !!(filters.q || filters.province || filters.modality || filters.coverage);

  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <header className="bg-background/90 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <Link href="/" aria-label="Anclaje, inicio">
            <Logo withText />
          </Link>
          <nav aria-label="Secciones" className="flex items-center gap-2">
            <Link
              href="/comunidad"
              className="text-muted-foreground hover:text-foreground hidden rounded-full px-3 py-2 text-sm font-medium sm:block"
            >
              Comunidad
            </Link>
            <Link
              href="/recursos"
              className="text-muted-foreground hover:text-foreground hidden rounded-full px-3 py-2 text-sm font-medium sm:block"
            >
              Recursos
            </Link>
            <Link
              href={panel ?? "/ingresar"}
              className="border-input hover:bg-muted inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold"
            >
              {panel ? "Mi panel" : "Ingresar"}
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 sm:px-5 sm:py-12">
        <section className="from-primary-soft via-card to-sun-soft/60 rounded-3xl border bg-gradient-to-br p-6 sm:p-10">
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">
            Buscador de psicólogos · Terapia online y presencial
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Encontrá tu psicóloga o psicólogo en Argentina
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl text-lg">
            Psicólogas y psicólogos de todo el país que usan Anclaje, con la matrícula verificada
            por nosotros. Mirá su perfil, cómo trabajan y pedí turno: le llega directo a ella o a
            él.
          </p>

          <form
            method="get"
            role="search"
            aria-label="Buscar profesionales"
            className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:items-end"
          >
            <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
              <Label htmlFor="f-q">Nombre, ciudad o tema</Label>
              <div className="relative">
                <Search
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2"
                  aria-hidden
                />
                <Input
                  id="f-q"
                  name="q"
                  type="search"
                  defaultValue={filters.q}
                  placeholder="Ej.: ansiedad, Paraná…"
                  maxLength={80}
                  className="pl-11"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-prov">Provincia</Label>
              <select
                id="f-prov"
                name="provincia"
                defaultValue={filters.province ?? ""}
                className={select}
              >
                <option value="">Todas</option>
                {provinces.map((code) => (
                  <option key={code} value={code}>
                    {jurisdictionName(code)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-mod">Modalidad</Label>
              <select
                id="f-mod"
                name="modalidad"
                defaultValue={filters.modality ?? ""}
                className={select}
              >
                <option value="">Todas</option>
                <option value="online">Online</option>
                <option value="presencial">Presencial</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="f-cov">Obra social</Label>
              <Input
                id="f-cov"
                name="cobertura"
                defaultValue={filters.coverage}
                placeholder="Ej.: OSDE"
                maxLength={80}
              />
            </div>
            <button
              type="submit"
              className="bg-primary text-primary-foreground h-12 rounded-full px-6 font-semibold shadow-sm hover:brightness-110 sm:col-span-2 lg:col-span-1"
            >
              Buscar
            </button>
          </form>
        </section>

        <section aria-labelledby="res-title" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="res-title" className="text-lg font-semibold" aria-live="polite">
              {shown.length === 1 ? "1 profesional" : `${shown.length} profesionales`}
              {filtered && " con esos filtros"}
            </h2>
            {filtered && (
              <Link
                href="/profesionales"
                className="text-primary flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
              >
                <X className="size-4" aria-hidden /> Sacar filtros
              </Link>
            )}
          </div>

          {shown.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => (
                <ProfileCard key={p.id} p={p} />
              ))}
            </ul>
          ) : (
            <p className="bg-muted/60 rounded-2xl p-6 text-center">
              {filtered
                ? "No encontramos profesionales con esos filtros. Probá sacar alguno."
                : "Todavía no hay perfiles publicados. Volvé en unos días."}
            </p>
          )}
        </section>

        <section aria-labelledby="faq-title" className="flex flex-col gap-4">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
          />
          <h2 id="faq-title" className="text-xl font-semibold">
            Preguntas frecuentes
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {FAQ.map(([q, a]) => (
              <details key={q} className="bg-card group rounded-2xl border p-5">
                <summary className="cursor-pointer font-semibold marker:text-[color:var(--primary)]">
                  {q}
                </summary>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-card flex flex-col gap-3 rounded-3xl border p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">¿Sos psicóloga o psicólogo?</h2>
            <p className="text-muted-foreground text-sm">
              Creá tu cuenta en Anclaje, activá tu perfil público y aparecé en este listado.
            </p>
          </div>
          <Link
            href={panel ?? "/registrarse?tipo=profesional"}
            className="border-input hover:bg-muted inline-flex h-11 shrink-0 items-center justify-center rounded-full border px-5 text-sm font-semibold"
          >
            {panel ? "Ir a mi panel" : "Sumar mi perfil"}
          </Link>
        </section>
      </main>

      <footer className="text-muted-foreground border-t px-4 py-6 text-center text-xs">
        <p className="flex items-center justify-center gap-1.5">
          <ShieldCheck className="size-4 shrink-0" aria-hidden />
          Anclaje verifica la matrícula de cada profesional antes de mostrar su perfil.
        </p>
        <p className="mt-1">
          No es un servicio de urgencias. Si estás en peligro, llamá al 911 o al 0800-345-1435
          (gratis, todo el país).
        </p>
      </footer>
    </div>
  );
}
