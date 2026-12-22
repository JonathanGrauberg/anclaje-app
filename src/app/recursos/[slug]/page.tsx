import { ArrowLeft, Download, Smartphone } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/misc";
import { BingoDrawer } from "@/components/bingo-drawer";
import {
  pagesLabel,
  PRINTABLES,
  printableBySlug,
  printableDownloads,
  printablePreview,
} from "@/lib/printables";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return PRINTABLES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/recursos/[slug]">): Promise<Metadata> {
  const p = printableBySlug((await params).slug);
  if (!p) return {};
  return {
    title: { absolute: `${p.title} PDF para imprimir gratis | Anclaje` },
    description: p.description,
    alternates: { canonical: `/recursos/${p.slug}` },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      type: "article",
      locale: "es_AR",
      siteName: "Anclaje",
      url: `/recursos/${p.slug}`,
      title: `${p.title} · imprimible gratis`,
      description: p.description,
      images: [{ url: printablePreview(p.slug), width: 794, height: 1123 }],
    },
  };
}

export default async function PrintablePage({ params }: PageProps<"/recursos/[slug]">) {
  const p = printableBySlug((await params).slug);
  if (!p) notFound();
  const downloads = printableDownloads(p);
  // Tres sugerencias: primero las del mismo tema, después las que siguen en la lista.
  const rest = PRINTABLES.filter((o) => o.slug !== p.slug);
  const others = [
    ...rest.filter((o) => o.topic === p.topic),
    ...rest.filter((o) => o.topic !== p.topic),
  ].slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    name: p.title,
    description: p.description,
    url: `${SITE_URL}/recursos/${p.slug}`,
    inLanguage: "es-AR",
    encodingFormat: "application/pdf",
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by-nc/4.0/",
    publisher: { "@type": "Organization", name: "Anclaje", url: SITE_URL },
    audience: { "@type": "Audience", audienceType: p.audience },
  };

  return (
    <div className="flex flex-col gap-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Link
        href="/recursos"
        className="text-muted-foreground hover:text-foreground inline-flex w-fit items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden /> Todos los imprimibles
      </Link>

      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <a
          href={downloads[0]!.href}
          className="bg-muted block rounded-3xl p-4 sm:p-6"
          aria-label={`Descargar ${p.title} en PDF`}
        >
          <Image
            src={printablePreview(p.slug)}
            alt={`Primera hoja de «${p.title}»`}
            width={794}
            height={1123}
            priority
            className="w-full rounded-lg shadow-md"
            sizes="(min-width: 768px) 420px, 90vw"
          />
        </a>

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-primary-soft text-primary">{p.topic}</Badge>
            <Badge className="bg-transparent">{p.audience}</Badge>
            <Badge className="bg-transparent">
              {p.variants
                ? `PDF · ${p.variants.length} versiones`
                : `PDF · ${pagesLabel(p.pages)} A4`}
            </Badge>
          </div>
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            {p.title} <span className="text-muted-foreground font-semibold">para imprimir</span>
          </h1>
          {p.about.map((t) => (
            <p key={t.slice(0, 20)} className="text-muted-foreground">
              {t}
            </p>
          ))}
          <div className="flex flex-wrap gap-3">
            {downloads.map((d) => (
              <a
                key={d.href}
                href={d.href}
                download
                className="bg-primary text-primary-foreground inline-flex min-h-12 w-fit items-center gap-2 rounded-full px-6 py-2 font-semibold shadow-sm hover:brightness-110"
              >
                <Download className="size-5 shrink-0" aria-hidden />
                {d.label ? (
                  <span className="leading-tight">
                    {d.label}
                    <span className="block text-xs font-normal opacity-85">
                      PDF · {pagesLabel(d.pages)}
                    </span>
                  </span>
                ) : (
                  "Descargar PDF gratis"
                )}
              </a>
            ))}
          </div>
          {p.slug === "bingo-de-emociones" && <BingoDrawer />}

          <section aria-labelledby="how" className="bg-card rounded-3xl border p-6">
            <h2 id="how" className="text-lg font-semibold">
              Cómo usarlo
            </h2>
            <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-sm">
              {p.howTo.map((t) => (
                <li key={t.slice(0, 20)}>{t}</li>
              ))}
            </ol>
          </section>

          {p.inApp && (
            <div className="bg-primary-soft flex gap-3 rounded-3xl p-5 text-sm">
              <Smartphone className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
              <p>
                <span className="font-semibold">¿Tus pacientes prefieren el celular?</span> En
                Anclaje hacen {p.inApp} desde la app y vos lo ves ordenado antes de la sesión.{" "}
                <Link href="/" className="text-primary font-medium underline">
                  Conocé Anclaje
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </div>

      <section aria-labelledby="more" className="flex flex-col gap-4">
        <h2 id="more" className="text-xl font-semibold">
          Más imprimibles
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                href={`/recursos/${o.slug}`}
                className="bg-card hover:bg-muted flex h-full flex-col gap-1 rounded-2xl border p-4"
              >
                <span className="font-semibold">{o.title}</span>
                <span className="text-muted-foreground text-sm">{o.audience}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
