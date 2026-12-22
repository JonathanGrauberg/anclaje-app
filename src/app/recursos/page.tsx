import { Download } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/misc";
import { pagesLabel, PRINTABLES, printablePdf, printablePreview } from "@/lib/printables";

export const metadata: Metadata = {
  title: { absolute: "Imprimibles de psicología gratis en PDF | Anclaje" },
  description:
    "Material para imprimir y usar en consultorio: diario de emociones, registro de pensamientos, guía de TDAH, red de apoyo, comunicación en pareja, bingo de emociones y más. Gratis, sin registro.",
  alternates: { canonical: "/recursos" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Anclaje",
    url: "/recursos",
    title: "Imprimibles de psicología gratis · Anclaje",
    description: "Hojas para el consultorio, gratis y sin registro.",
  },
};

export default function ResourcesPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Imprimibles para el consultorio
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Hojas de trabajo gratis, en PDF y sin registro. Hechas por Anclaje para usar en sesión o
          entre sesiones. Si querés pedir otra, contalo en la{" "}
          <Link href="/comunidad" className="text-primary font-medium underline">
            Comunidad
          </Link>
          .
        </p>
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PRINTABLES.map((p) => (
          <li key={p.slug} className="bg-card flex flex-col overflow-hidden rounded-3xl border">
            <Link href={`/recursos/${p.slug}`} className="bg-muted block p-4 pb-0">
              <Image
                src={printablePreview(p.slug)}
                alt={`Vista previa de la hoja «${p.title}»`}
                width={794}
                height={1123}
                className="h-56 w-full rounded-t-lg object-cover object-top shadow-sm"
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
              />
            </Link>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-primary-soft text-primary">{p.topic}</Badge>
                <Badge className="bg-transparent">{p.audience}</Badge>
              </div>
              <h2 className="text-lg font-semibold">
                <Link href={`/recursos/${p.slug}`} className="hover:underline">
                  {p.title}
                </Link>
              </h2>
              <p className="text-muted-foreground flex-1 text-sm">{p.description}</p>
              {p.variants ? (
                <Link
                  href={`/recursos/${p.slug}`}
                  className="text-primary mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-semibold hover:underline"
                >
                  <Download className="size-4" aria-hidden />
                  Elegir versión · {p.variants.length} PDF
                </Link>
              ) : (
                <a
                  href={printablePdf(p.slug)}
                  download
                  className="text-primary mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-semibold hover:underline"
                >
                  <Download className="size-4" aria-hidden />
                  Descargar PDF · {pagesLabel(p.pages)}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
