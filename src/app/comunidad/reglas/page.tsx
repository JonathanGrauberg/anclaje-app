import type { Metadata } from "next";
import Link from "next/link";
import { FORUM_RULES } from "@/lib/validation/forum";

export const metadata: Metadata = {
  title: { absolute: "Reglas de la Comunidad | Anclaje" },
  description: "Cómo cuidamos la Comunidad de Anclaje, el espacio entre colegas de la psicología.",
  alternates: { canonical: "/comunidad/reglas" },
  robots: { index: true, follow: true, "max-image-preview": "large" },
};

export default function RulesPage() {
  return (
    <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Reglas de la Comunidad</h1>
        <p className="text-muted-foreground mt-1">
          Un espacio entre colegas. Para que siga siendo útil y cuidado:
        </p>
      </div>
      <ol className="flex flex-col gap-3">
        {FORUM_RULES.map((r, i) => (
          <li key={r.title} className="bg-card flex gap-4 rounded-2xl border p-5">
            <span className="text-primary text-xl font-bold" aria-hidden>
              {i + 1}
            </span>
            <div>
              <h2 className="font-semibold">{r.title}</h2>
              <p className="text-muted-foreground text-sm">{r.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground text-sm">
        Si ves algo que no cumple estas reglas, tocá «Reportar». Lo que no corresponda se baja. Cada
        publicación es responsabilidad de quien la escribe.
      </p>
      <Link href="/comunidad" className="text-primary text-sm font-medium underline">
        Volver a la Comunidad
      </Link>
    </div>
  );
}
