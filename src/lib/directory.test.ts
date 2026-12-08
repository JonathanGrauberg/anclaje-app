import { describe, expect, it } from "vitest";
import { filterProfiles, parseFilters, provincesIn } from "./directory";

const base = {
  headline: null,
  approaches: [] as string[],
  audiences: [] as string[],
  city: null,
  coverage: null,
};
const pros = [
  {
    ...base,
    displayName: "Lic. María Pérez",
    province: "ER",
    city: "Paraná",
    inPerson: true,
    online: false,
    approaches: ["TCC", "Ansiedad"],
    coverage: "OSDE, IOSPER",
  },
  {
    ...base,
    displayName: "Julián Gómez",
    province: "CABA",
    inPerson: false,
    online: true,
    coverage: "Particular",
  },
  { ...base, displayName: "Ana Ríos", province: null, inPerson: true, online: true },
];
const none = { q: "", province: null, modality: null, coverage: "" };
const names = (f: Parameters<typeof filterProfiles>[1]) =>
  filterProfiles(pros, f).map((p) => p.displayName);

describe("parseFilters", () => {
  it("descarta valores inválidos", () => {
    expect(parseFilters({ provincia: "XX", modalidad: "otra", q: "  ana " })).toEqual({
      q: "ana",
      province: null,
      modality: null,
      coverage: "",
    });
  });
  it("acepta provincia en minúscula y toma el primer valor repetido", () => {
    expect(parseFilters({ provincia: ["er", "SF"], modalidad: "online" })).toMatchObject({
      province: "ER",
      modality: "online",
    });
  });
});

describe("filterProfiles", () => {
  it("sin filtros devuelve todo", () => {
    expect(names(none)).toHaveLength(3);
  });
  it("busca por nombre, ciudad o enfoque sin importar tildes", () => {
    expect(names({ ...none, q: "maria" })).toEqual(["Lic. María Pérez"]);
    expect(names({ ...none, q: "parana ansiedad" })).toEqual(["Lic. María Pérez"]);
    expect(names({ ...none, q: "rios" })).toEqual(["Ana Ríos"]);
  });
  it("filtra por provincia y modalidad", () => {
    expect(names({ ...none, province: "CABA" })).toEqual(["Julián Gómez"]);
    expect(names({ ...none, modality: "online" })).toEqual(["Julián Gómez", "Ana Ríos"]);
    expect(names({ ...none, modality: "presencial" })).toEqual(["Lic. María Pérez", "Ana Ríos"]);
  });
  it("filtra por obra social en el texto de cobertura", () => {
    expect(names({ ...none, coverage: "iosper" })).toEqual(["Lic. María Pérez"]);
    expect(names({ ...none, coverage: "swiss" })).toEqual([]);
  });
});

describe("provincesIn", () => {
  it("lista cada provincia una vez, sin vacías", () => {
    expect(provincesIn([...pros, ...pros])).toEqual(["ER", "CABA"]);
  });
});
