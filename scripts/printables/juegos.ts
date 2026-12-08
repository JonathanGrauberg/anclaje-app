// Partes de la neurona y sopas de letras de emociones. Dibujo, textos y grillas propios.
import type { Printable } from "../../src/lib/printables";
import { blob, C, esc, header, page } from "./kit";

const sub = (eyebrow: string, title: string, lead: string) => `<div class="col" style="gap:2mm">
    <div class="eyebrow">${esc(eyebrow)}</div>
    <h1 style="font-size:21pt">${title}${/[?!]$/.test(title) ? "" : '<span class="dot">.</span>'}</h1>
    <p class="lead">${lead}</p>
  </div>`;

// ───────────────────────── Neurona ─────────────────────────

const PARTS = [
  {
    n: 1,
    t: "Dendritas",
    d: "Ramitas que reciben los mensajes de otras neuronas. Cuantas más conexiones, más información le llega.",
  },
  {
    n: 2,
    t: "Cuerpo celular (soma)",
    d: "Junta los mensajes que llegan y «decide» si los pasa o no.",
  },
  {
    n: 3,
    t: "Núcleo",
    d: "Tiene la información genética y dirige el funcionamiento de la célula.",
  },
  {
    n: 4,
    t: "Axón",
    d: "Un cable largo por el que viaja el impulso eléctrico hacia otras neuronas.",
  },
  {
    n: 5,
    t: "Vaina de mielina",
    d: "Capa que envuelve al axón como el plástico de un cable: hace que el mensaje viaje más rápido.",
  },
  {
    n: 6,
    t: "Nodos de Ranvier",
    d: "Espacios entre tramos de mielina: el impulso va «saltando» de uno a otro.",
  },
  {
    n: 7,
    t: "Terminales del axón",
    d: "Las puntas donde termina el axón. Guardan los neurotransmisores.",
  },
  { n: 8, t: "Sinapsis", d: "El espacio mínimo entre dos neuronas, donde se pasan el mensaje." },
  {
    n: 9,
    t: "Neurotransmisores",
    d: "Mensajeros químicos (como la serotonina o la dopamina) que cruzan la sinapsis.",
  },
];

/** Neurona dibujada a mano (viewBox 300×140). `labels`: nombres o solo números para completar. */
function neuronSvg(labels: boolean) {
  const ink = C.primary;
  const dendrites = [
    "M44 58 C34 50 26 44 14 40",
    "M30 46 C28 38 24 32 20 24",
    "M22 42 C16 44 10 48 4 50",
    "M46 52 C42 40 40 30 42 16",
    "M42 28 C36 24 32 20 30 10",
    "M43 24 C48 20 52 16 58 12",
    "M58 50 C62 38 68 30 76 24",
    "M68 34 C72 34 78 36 84 36",
    "M44 76 C34 84 26 92 14 98",
    "M26 90 C20 88 12 88 4 90",
    "M24 92 C22 100 20 108 18 116",
    "M54 82 C54 94 56 104 62 116",
    "M55 100 C50 106 46 112 42 118",
    "M40 66 C30 66 20 64 8 66",
  ];
  const myelin = [86, 112, 138, 164, 190]
    .map(
      (x) =>
        `<rect x="${x}" y="61.5" width="21" height="11" rx="5.5" fill="${C.sunSoft}" stroke="${C.sun}" stroke-width="1"/>`,
    )
    .join("");
  const terminals = [
    "M214 67 C224 60 230 50 240 42",
    "M214 67 C226 64 236 60 248 58",
    "M214 67 C226 70 236 74 248 78",
    "M214 67 C224 74 230 84 238 94",
  ];
  const bulbs: [number, number][] = [
    [242, 40],
    [251, 57],
    [251, 79],
    [240, 96],
  ];
  // Detalle de la sinapsis, abajo a la derecha.
  const synapse = `
    <g transform="translate(222 104)">
      <rect x="-6" y="-6" width="82" height="40" rx="8" fill="#fff" stroke="${C.line}"/>
      <path d="M8 -2 C8 12 24 16 34 16 C44 16 60 12 60 -2" fill="${C.sageSoft}" stroke="${ink}" stroke-width="1.2"/>
      <path d="M8 34 C8 26 24 23 34 23 C44 23 60 26 60 34" fill="${C.primarySoft}" stroke="${ink}" stroke-width="1.2"/>
      ${[
        [22, 6],
        [32, 9],
        [44, 6],
        [38, 2],
        [27, 1],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff" stroke="${ink}" stroke-width=".7"/>`,
        )
        .join("")}
      ${[
        [28, 19.5],
        [34, 18.5],
        [40, 20],
        [31, 21],
        [37, 21.5],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${C.red}"/>`)
        .join("")}
    </g>`;
  // Marcadores numerados: [n, x, y del punto, x, y de la etiqueta].
  const marks: [number, number, number, number, number][] = [
    [1, 30, 46, 22, 8],
    [2, 50, 76, 70, 100],
    [3, 52, 64, 74, 52],
    [4, 112, 67, 120, 92],
    [5, 147, 62, 176, 40],
    [6, 134, 67, 96, 40],
    [7, 248, 58, 290, 22],
    [8, 256, 123, 186, 120],
    [9, 262, 124, 292, 147],
  ];
  const mark = ([n, x, y, lx, ly]: (typeof marks)[number]) => {
    const part = PARTS[n - 1]!;
    return `<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${C.muted}" stroke-width=".45" stroke-dasharray="1.2 1"/>
      <circle cx="${x}" cy="${y}" r="1.1" fill="${C.muted}"/>
      <circle cx="${lx}" cy="${ly}" r="4" fill="${ink}"/>
      <text x="${lx}" y="${ly + 1.5}" text-anchor="middle" font-size="4.4" font-weight="800" fill="#fff">${n}</text>
      ${
        labels
          ? `<text x="${lx + (lx > 260 ? -6 : 6)}" y="${ly + 1.6}" text-anchor="${lx > 260 ? "end" : "start"}" font-size="4.6" font-weight="700" fill="${C.ink}">${part.t.replace(/ \(soma\)/, "")}</text>`
          : ""
      }`;
  };
  return `<svg viewBox="0 0 300 152" style="width:100%;height:auto;overflow:visible">
    <g fill="none" stroke="${ink}" stroke-linecap="round">
      ${dendrites.map((d, i) => `<path d="${d}" stroke-width="${i % 3 === 0 ? 2.4 : 1.6}"/>`).join("")}
    </g>
    <path d="M73 67 L214 67" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    ${myelin}
    <g fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round">${terminals.map((d) => `<path d="${d}"/>`).join("")}</g>
    ${bulbs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.sageSoft}" stroke="${ink}" stroke-width="1.2"/>`).join("")}
    <path d="M38 64 C36 50 46 44 54 46 C62 44 72 52 74 60 C78 64 78 70 74 72 C70 82 60 86 52 84 C42 84 36 76 38 64 Z" fill="${C.sageSoft}" stroke="${ink}" stroke-width="1.6"/>
    <circle cx="54" cy="64" r="7" fill="${C.primarySoft}" stroke="${ink}" stroke-width="1.2"/>
    <circle cx="56" cy="62" r="2" fill="${ink}" opacity=".6"/>
    ${synapse}
    <path d="M246 84 C252 90 256 96 256 104" fill="none" stroke="${C.muted}" stroke-width=".5" stroke-dasharray="1 1"/>
    ${marks.map(mark).join("")}
  </svg>`;
}

function neuronaP1(p: Printable) {
  return page(
    p,
    `${header(p, "Las neuronas son las células del sistema nervioso. Se pasan mensajes entre sí con señales eléctricas y químicas: así pensamos, sentimos, recordamos y nos movemos.")}
     <div class="card" style="padding:6mm 5mm 8mm">${neuronSvg(true)}</div>
     <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm">
       ${PARTS.map(
         (x) =>
           `<div style="display:flex;gap:2mm"><span style="flex:none;width:5.5mm;height:5.5mm;border-radius:99px;background:${C.primary};color:#fff;font-weight:800;font-size:8pt;display:flex;align-items:center;justify-content:center">${x.n}</span><div><b style="font-size:9pt">${x.t}</b><p class="small">${x.d}</p></div></div>`,
       ).join("")}
     </div>
     <div class="card" style="background:${C.sunSoft};border:none;display:flex;flex-direction:column;gap:1.5mm">
       <h2>¿Y esto qué tiene que ver con lo que siento?</h2>
       <p style="font-size:9.5pt;line-height:1.5">Cada vez que repetimos un pensamiento o una conducta, las neuronas que participan se conectan con más fuerza: «las que se activan juntas, se conectan». Por eso los hábitos se vuelven automáticos, y por eso <b>cambiar lleva tiempo y práctica</b>: hay que ir armando caminos nuevos. El cerebro puede hacerlo toda la vida; a eso se le llama <b>neuroplasticidad</b>.</p>
     </div>`,
    blob("162mm", "-24mm", "66mm", C.primarySoft),
  );
}

function neuronaP2(p: Printable) {
  const bank = [...PARTS.map((x) => x.t)].sort((a, b) => a.localeCompare(b, "es"));
  return page(
    p,
    `${sub("Para completar", "¿Te acordás de las partes?", "Escribí el nombre de cada parte al lado de su número. Ayudate con el banco de palabras y, al terminar, corregí con la primera hoja.")}
     <div class="card" style="padding:6mm 5mm 8mm">${neuronSvg(false)}</div>
     <div class="card" style="background:${C.sageSoft};border:none">
       <h2 style="font-size:10.5pt">Banco de palabras</h2>
       <div style="display:flex;flex-wrap:wrap;gap:2mm;margin-top:2mm">${bank.map((w) => `<span class="pill" style="background:#fff;font-size:9pt;padding:3px 10px">${w}</span>`).join("")}</div>
     </div>
     <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm 6mm">
       ${PARTS.map((x) => `<div style="display:flex;align-items:flex-end;gap:2mm"><b style="font-size:10pt;color:${C.primary}">${x.n}.</b><div class="write" style="flex:1"></div></div>`).join("")}
     </div>
     <div class="card" style="display:flex;flex-direction:column;gap:2mm">
       <h2>Para pensar</h2>
       <p class="small">Elegí un hábito que te gustaría armar (o desarmar). ¿Qué podrías repetir todos los días, aunque sea un poquito, para empezar a «construir el camino»?</p>
       <div class="write"></div><div class="write"></div>
     </div>`,
    blob("-26mm", "236mm", "64mm", C.sunSoft),
  );
}

export const neurona = (p: Printable) => neuronaP1(p) + neuronaP2(p);

// ───────────────────────── Sopas de letras ─────────────────────────

/** Generador determinístico (mismo PDF en cada build). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const plain = (w: string) => w.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();

type Placed = { word: string; cells: [number, number][] };

function buildSearch(words: string[], size: number, dirs: [number, number][], seed: number) {
  const rand = rng(seed);
  for (let attempt = 0; attempt < 200; attempt++) {
    const grid: (string | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
    const placed: Placed[] = [];
    let ok = true;
    for (const raw of [...words].sort((a, b) => b.length - a.length)) {
      const w = plain(raw);
      let done = false;
      for (let tries = 0; tries < 400 && !done; tries++) {
        const [dr, dc] = dirs[Math.floor(rand() * dirs.length)]!;
        const r0 = Math.floor(rand() * size);
        const c0 = Math.floor(rand() * size);
        const cells: [number, number][] = [];
        for (let i = 0; i < w.length; i++) {
          const r = r0 + dr * i;
          const c = c0 + dc * i;
          if (r < 0 || c < 0 || r >= size || c >= size) break;
          const cur = grid[r]![c];
          if (cur && cur !== w[i]) break;
          cells.push([r, c]);
        }
        if (cells.length !== w.length) continue;
        cells.forEach(([r, c], i) => (grid[r]![c] = w[i]!));
        placed.push({ word: raw, cells });
        done = true;
      }
      if (!done) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const filled = grid.map((row) => row.map((ch) => ch ?? ABC[Math.floor(rand() * ABC.length)]!));
    return { grid: filled, placed };
  }
  throw new Error("No pude armar la sopa de letras");
}

const H: [number, number] = [0, 1];
const V: [number, number] = [1, 0];
const D1: [number, number] = [1, 1];
const D2: [number, number] = [-1, 1];
const LEVELS = [
  {
    name: "Nivel 1",
    hint: "Las palabras están en horizontal (→) y en vertical (↓).",
    size: 10,
    dirs: [H, V],
    words: ["Alegría", "Miedo", "Enojo", "Calma", "Tristeza", "Amor", "Asco", "Sorpresa"],
    seed: 11,
  },
  {
    name: "Nivel 2",
    hint: "Ahora también hay palabras en diagonal (↘ ↗).",
    size: 13,
    dirs: [H, V, D1, D2],
    words: [
      "Ternura",
      "Orgullo",
      "Vergüenza",
      "Celos",
      "Culpa",
      "Ansiedad",
      "Gratitud",
      "Nostalgia",
      "Ilusión",
      "Timidez",
      "Confianza",
      "Alivio",
    ],
    seed: 23,
  },
  {
    name: "Nivel 3",
    hint: "Hay palabras en todas las direcciones, también al revés (← ↑ ↖ ↙).",
    size: 15,
    dirs: [H, V, D1, D2, [0, -1], [-1, 0], [-1, -1], [1, -1]] as [number, number][],
    words: [
      "Frustración",
      "Melancolía",
      "Entusiasmo",
      "Serenidad",
      "Impaciencia",
      "Admiración",
      "Desánimo",
      "Compasión",
      "Euforia",
      "Rencor",
      "Esperanza",
      "Soledad",
      "Empatía",
      "Angustia",
      "Satisfacción",
    ],
    seed: 37,
  },
];

function gridHtml(grid: string[][], cell: number, hl?: Set<string>) {
  return `<table style="border-collapse:collapse;margin:0 auto;font-weight:700;font-size:${(cell * 0.5).toFixed(1)}mm">${grid
    .map(
      (row, r) =>
        `<tr>${row
          .map(
            (ch, c) =>
              `<td style="width:${cell}mm;height:${cell}mm;text-align:center;vertical-align:middle;border:1px solid ${C.line};${hl?.has(`${r},${c}`) ? `background:${C.sun};color:${C.ink}` : hl ? `color:#c9c3ba` : ""}">${ch}</td>`,
          )
          .join("")}</tr>`,
    )
    .join("")}</table>`;
}

export function sopa(p: Printable) {
  const built = LEVELS.map((l) => ({ ...l, ...buildSearch(l.words, l.size, l.dirs, l.seed) }));
  const sheets = built.map((l, i) => {
    const cell = Math.min(15, 150 / l.size);
    return page(
      p,
      `${i === 0 ? header(p, `${l.hint} Cada vez que encuentres una, pensá en un momento en que la sentiste.`, `${p.topic} · ${l.name}`) : sub(`${p.topic} · ${l.name}`, "Sopa de letras de emociones", `${l.hint} Las palabras van sin tildes.`)}
       <div style="padding:2mm 0">${gridHtml(l.grid, cell)}</div>
       <div class="card" style="background:${C.sageSoft};border:none">
         <h2 style="font-size:10.5pt">Buscá estas ${l.words.length} emociones</h2>
         <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1.5mm 4mm;margin-top:2mm;font-size:9.5pt">${l.words.map((w) => `<span>☐ ${w}</span>`).join("")}</div>
       </div>
       <div class="card" style="display:flex;gap:6mm;align-items:center">
         <p class="small" style="flex:1"><b style="color:${C.ink}">Para conversar:</b> de las que encontraste, ¿cuál sentiste esta semana? ¿Cuál te cuesta más mostrar?</p>
         <div style="flex:1"><div class="write"></div></div>
       </div>`,
      blob(
        i % 2 ? "-26mm" : "164mm",
        i % 2 ? "240mm" : "-24mm",
        "62mm",
        i === 1 ? C.sunSoft : C.primarySoft,
      ),
    );
  });
  const solutions = page(
    p,
    `${sub("Soluciones", "Las respuestas", "Para corregir al final. Si las vas a usar con chicas y chicos, imprimí esta hoja aparte.")}
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:6mm;align-items:start">
       ${built
         .map((l) => {
           const hl = new Set(l.placed.flatMap((x) => x.cells.map(([r, c]) => `${r},${c}`)));
           return `<div class="col" style="gap:2mm"><h2 style="font-size:10.5pt">${l.name}</h2>${gridHtml(l.grid, 82 / l.size, hl)}</div>`;
         })
         .join("")}
       <div class="card" style="background:${C.sunSoft};border:none;display:flex;flex-direction:column;gap:2mm">
         <h2 style="font-size:10.5pt">Ideas para seguir</h2>
         <ul style="padding-left:4.5mm;font-size:9pt;line-height:1.45;display:flex;flex-direction:column;gap:1.2mm">
           <li>Ordenen las emociones de la más agradable a la más desagradable.</li>
           <li>Elijan una y actúenla sin palabras: el resto adivina.</li>
           <li>Dibujen en qué parte del cuerpo se siente cada una.</li>
           <li>Inventen una emoción nueva y pónganle nombre.</li>
         </ul>
       </div>
     </div>`,
    blob("164mm", "-24mm", "60mm", C.sageSoft),
  );
  return sheets.join("") + solutions;
}
