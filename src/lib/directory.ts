import { JURISDICTION_CODES } from "@/lib/licenses";
import { normalize } from "@/lib/utils";

// Filtros del listado público /profesionales. Lógica pura (se prueba con Vitest): la página la
// corre en el servidor sobre los perfiles que ya pasaron las reglas de visibilidad.

export type Modality = "online" | "presencial";

export type DirectoryFilters = {
  q: string;
  province: string | null;
  modality: Modality | null;
  coverage: string;
};

type Searchable = {
  displayName: string;
  headline: string | null;
  approaches: string[];
  audiences: string[];
  city: string | null;
  province: string | null;
  inPerson: boolean;
  online: boolean;
  coverage: string | null;
};

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const clean = (v: string) => v.trim().slice(0, 80);

/** Lee los filtros de la URL, descartando lo que no sea válido. */
export function parseFilters(params: Record<string, string | string[] | undefined>) {
  const province = first(params.provincia).toUpperCase();
  const modality = first(params.modalidad);
  return {
    q: clean(first(params.q)),
    province: (JURISDICTION_CODES as readonly string[]).includes(province) ? province : null,
    modality: modality === "online" || modality === "presencial" ? modality : null,
    coverage: clean(first(params.cobertura)),
  } satisfies DirectoryFilters;
}

/** Cada palabra buscada tiene que aparecer en alguno de los textos (sin importar tildes). */
const matchesWords = (query: string, haystack: (string | null)[]) => {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const text = normalize(haystack.filter(Boolean).join(" "));
  return words.every((w) => text.includes(w));
};

export function filterProfiles<T extends Searchable>(profiles: T[], f: DirectoryFilters): T[] {
  return profiles.filter(
    (p) =>
      (!f.province || p.province === f.province) &&
      (f.modality !== "online" || p.online) &&
      (f.modality !== "presencial" || p.inPerson) &&
      (!f.coverage || matchesWords(f.coverage, [p.coverage])) &&
      (!f.q ||
        matchesWords(f.q, [p.displayName, p.headline, p.city, ...p.approaches, ...p.audiences])),
  );
}

/** Las provincias que tienen al menos una profesional listada (para el desplegable). */
export function provincesIn(profiles: { province: string | null }[]) {
  return [...new Set(profiles.map((p) => p.province).filter((p): p is string => !!p))];
}
