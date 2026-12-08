// Genera los imprimibles de /recursos (PDF A4 + vista previa JPG) en public/descargas/.
// Uso: npx tsx scripts/printables/build.ts   (usa el Chromium de Playwright)
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import { BRAND, lighthouseSvg } from "../../src/lib/brand";
import { PRINTABLES, type Printable } from "../../src/lib/printables";

const OUT = path.resolve("public/descargas");
const C = {
  ink: "#2a2833",
  muted: "#66626f",
  primary: BRAND.ink,
  primarySoft: "#e3efea",
  sage: "#a9ccc1",
  sageSoft: "#dcebe5",
  sun: BRAND.light,
  sunSoft: "#fdf0c4",
  sand: "#f1ece4",
  line: "#e6dfd4",
  red: "#e07a6b",
  redSoft: "#fbe6e2",
  green: "#6fb58a",
  greenSoft: "#e2f2e7",
};

type Family = { label: string; color: string; children: { label: string; children: string[] }[] };
type Distortion = { name: string; description: string; example: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { font-family: Inter, system-ui, sans-serif; color: ${C.ink}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 14mm 14mm 0; position: relative; overflow: hidden; display: flex; flex-direction: column; page-break-after: always; background: #fff; }
.page:last-child { page-break-after: auto; }
.blob { position: absolute; border-radius: 50%; z-index: 0; }
.content { position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; gap: 5mm; min-height: 0; }
.eyebrow { display: inline-flex; gap: 6px; align-items: center; font-size: 8.5pt; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: ${C.primary}; background: ${C.primarySoft}; padding: 4px 10px; border-radius: 99px; width: fit-content; }
h1 { font-size: 27pt; line-height: 1.05; font-weight: 800; letter-spacing: -.02em; }
h1 .dot { color: ${C.sun}; }
h2 { font-size: 12.5pt; font-weight: 700; letter-spacing: -.01em; }
.lead { font-size: 10.5pt; line-height: 1.45; color: ${C.muted}; max-width: 150mm; }
.small { font-size: 8.5pt; color: ${C.muted}; line-height: 1.4; }
.card { border: 1.2px solid ${C.line}; border-radius: 14px; padding: 4mm 5mm; background: #fff; }
.lines { flex: 1; background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 7.6mm, ${C.line} 7.6mm, ${C.line} 7.9mm); min-height: 16mm; }
table.grid { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 8.5pt; }
table.grid th { text-align: left; font-weight: 700; padding: 3mm 2.5mm; color: #fff; background: ${C.primary}; vertical-align: bottom; line-height: 1.2; }
table.grid th:first-child { border-top-left-radius: 10px; }
table.grid th:last-child { border-top-right-radius: 10px; }
table.grid th span { display: block; font-weight: 400; opacity: .85; font-size: 7.5pt; margin-top: 2px; }
table.grid td { border-bottom: 1.2px solid ${C.line}; border-right: 1.2px solid ${C.line}; vertical-align: top; padding: 2mm 2.5mm; }
table.grid td:first-child { border-left: 1.2px solid ${C.line}; }
table.grid tr.example td { background: ${C.sunSoft}; color: ${C.muted}; font-style: italic; }
.footer { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 6mm; padding: 4mm 0 6mm; margin-top: 4mm; border-top: 1.2px solid ${C.line}; font-size: 7.5pt; color: ${C.muted}; }
.brand { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 11pt; color: ${C.ink}; }
.brand svg { width: 22px; height: 22px; }
.brand .d { color: ${C.sun}; }
.footer .right { text-align: right; line-height: 1.45; }
.footer b { color: ${C.primary}; font-weight: 600; }
.pill { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 7.5pt; font-weight: 600; }
.row { display: flex; gap: 4mm; }
.col { display: flex; flex-direction: column; gap: 3mm; }
.write { border-bottom: 1.2px solid ${C.line}; height: 8mm; }
`;

function footer(p: Printable) {
  return `<div class="footer">
    <div class="brand">${lighthouseSvg()}<span><span class="d">.</span>anclaje</span></div>
    <div class="right">
      <b>${esc(p.title)}</b> · Más material gratis en <b>anclaje.webistudio.net/recursos</b><br/>
      ${p.inApp ? `¿Preferís hacerlo desde el celu? Probá ${esc(p.inApp)} en Anclaje. · ` : ""}Licencia CC BY-NC 4.0
    </div>
  </div>`;
}

function page(p: Printable, body: string, blobs = "") {
  return `<section class="page">${blobs}<div class="content">${body}</div>${footer(p)}</section>`;
}

const blob = (x: string, y: string, size: string, color: string, op = 1) =>
  `<div class="blob" style="left:${x};top:${y};width:${size};height:${size};background:${color};opacity:${op}"></div>`;

function header(p: Printable, lead: string, eyebrow = `${p.topic} · ${p.audience}`) {
  return `<div class="col" style="gap:3mm">
    <div class="eyebrow">${esc(eyebrow)}</div>
    <h1>${esc(p.title)}<span class="dot">.</span></h1>
    <p class="lead">${lead}</p>
  </div>`;
}

// ───────────────────────── Hojas ─────────────────────────

function diario(p: Printable, families: Family[]) {
  // Columnas parejas: Ira, Tristeza, Sorpresa | Asco, Felicidad, Miedo.
  const order = ["Ira", "Tristeza", "Sorpresa", "Asco", "Felicidad", "Miedo"];
  const sorted = [...families].sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));
  const fams = sorted
    .map(
      (
        f,
      ) => `<div class="card" style="border-color:${f.color}55;background:${f.color}14;padding:3.5mm 4mm;break-inside:avoid;margin-bottom:3.5mm">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:2mm">
          <span style="width:10px;height:10px;border-radius:50%;background:${f.color}"></span>
          <h2 style="font-size:11pt">${esc(f.label)}</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:1.3mm">
          ${f.children
            .map(
              (c) =>
                `<div style="font-size:8.6pt;line-height:1.3"><span class="pill" style="background:#fff;border:1px solid ${f.color}88;margin-right:4px">${esc(c.label)}</span><span style="color:${C.muted}">${c.children.map(esc).join(" · ")}</span></div>`,
            )
            .join("")}
        </div>
      </div>`,
    )
    .join("");
  const p1 = page(
    p,
    `${header(p, "Ponerle nombre a lo que sentís ya es una forma de cuidarte. Usá esta lista cuando «bien» o «mal» te queden cortos, y anotá tus momentos en el registro de la página siguiente.")}
    <div style="columns:2;column-gap:3.5mm">${fams}</div>
    <div class="card" style="background:${C.sand};border:none">
      <h2>Para tener en cuenta</h2>
      <ul class="small" style="margin:2mm 0 0 4mm;line-height:1.6;font-size:9pt">
        <li>No hay emociones buenas o malas: todas dicen algo de lo que te pasa.</li>
        <li>Podés sentir varias a la vez, incluso algunas que parecen opuestas.</li>
        <li>Anotá cerca del momento, aunque sea con pocas palabras. No hace falta escribir lindo.</li>
      </ul>
    </div>`,
    blob("158mm", "-34mm", "80mm", C.sunSoft),
  );
  const rows = Array.from({ length: 7 })
    .map(() => `<tr style="height:25mm"><td></td><td></td><td></td><td></td><td></td></tr>`)
    .join("");
  const p2 = page(
    p,
    `<div class="row" style="align-items:flex-end;justify-content:space-between">
       <div class="col" style="gap:2mm"><div class="eyebrow">Mi semana</div><h1 style="font-size:20pt">Registro de emociones<span class="dot">.</span></h1></div>
       <div class="small" style="text-align:right">Semana del ____ / ____ al ____ / ____</div>
     </div>
     <table class="grid">
      <thead><tr>
        <th style="width:15%">Día y hora</th>
        <th style="width:27%">¿Qué pasó?<span>Dónde estabas, con quién</span></th>
        <th style="width:21%">¿Qué sentí?<span>Palabra y fuerza de 0 a 10</span></th>
        <th style="width:20%">¿Qué hice?</th>
        <th style="width:17%">¿Qué me ayudó?</th>
      </tr></thead>
      <tbody>${rows}</tbody>
     </table>
     <div class="card" style="background:${C.primarySoft};border:none;display:flex;gap:5mm;align-items:center">
       <h2 style="white-space:nowrap">Al final de la semana</h2>
       <p class="small" style="font-size:9pt">¿Qué emoción apareció más? ¿En qué situaciones? ¿Qué te ayudó? Llevalo a tu próxima sesión.</p>
     </div>`,
  );
  return p1 + p2;
}

function semaforo(p: Printable) {
  const light = (
    color: string,
    soft: string,
    title: string,
    verb: string,
    text: string,
    prompt: string,
  ) => `
    <div class="row" style="align-items:stretch;gap:5mm">
      <div style="width:30mm;display:flex;align-items:center;justify-content:center">
        <div style="position:relative;z-index:1;width:26mm;height:26mm;border-radius:50%;background:${color};box-shadow:0 0 0 3mm ${soft}"></div>
      </div>
      <div class="card" style="flex:1;background:${soft};border:none;display:flex;flex-direction:column;gap:2mm;padding:5mm 6mm">
        <div style="display:flex;align-items:baseline;gap:8px"><h2 style="font-size:16pt">${title}</h2><span style="font-weight:700;color:${C.muted}">${verb}</span></div>
        <p style="font-size:10pt;line-height:1.45">${text}</p>
        <p class="small" style="font-weight:600;color:${C.ink};margin-top:1mm">${prompt}</p>
        <div class="write" style="border-color:#0002;height:9mm"></div><div class="write" style="border-color:#0002;height:9mm"></div>
      </div>
    </div>`;
  return page(
    p,
    `${header(p, "Cuando una emoción se pone muy fuerte, hacé como los autos en la esquina: primero frená, después pensá y recién ahí elegí qué hacer.")}
     <div style="display:flex;flex-direction:column;gap:5mm;position:relative;flex:1;justify-content:space-between">
       <div style="position:absolute;left:11mm;top:6mm;bottom:6mm;width:8mm;background:${C.ink};border-radius:8mm;opacity:.9"></div>
       ${light(C.red, C.redSoft, "Rojo", "¡Frená!", "Sentís la emoción muy fuerte: enojo, miedo, nervios. Antes de hacer o decir algo, pará. Respirá hondo tres veces, despacito.", "Cuando estoy en rojo, en mi cuerpo siento…")}
       ${light(C.sun, C.sunSoft, "Amarillo", "Pensá", "Ya estás un poco más tranquila o tranquilo. Preguntate qué pasó, qué sentís y qué podrías hacer. Hay más de una opción.", "Lo que me ayuda a pasar del rojo al amarillo es…")}
       ${light(C.green, C.greenSoft, "Verde", "Elegí", "Elegí la opción que te cuide a vos y a los demás. Si no sabés cuál, pedile ayuda a una persona grande de confianza.", "Cuando estoy en verde, puedo…")}
     </div>
     <div class="card" style="border-style:dashed;display:flex;gap:5mm;align-items:center">
       <h2 style="white-space:nowrap">Mi persona de confianza</h2>
       <div class="write" style="flex:1"></div>
     </div>`,
    blob("158mm", "-26mm", "80mm", C.greenSoft),
  );
}

function abc(p: Printable) {
  const rows = Array.from({ length: 5 })
    .map(() => `<tr style="height:30mm"><td></td><td></td><td></td><td></td></tr>`)
    .join("");
  const letter = (l: string, t: string, d: string, bg: string) =>
    `<div class="card" style="flex:1;background:${bg};border:none;display:flex;gap:3mm;align-items:flex-start">
       <span style="font-size:24pt;font-weight:800;color:${C.primary};line-height:1">${l}</span>
       <div><h2 style="font-size:11pt">${t}</h2><p class="small">${d}</p></div>
     </div>`;
  return page(
    p,
    `${header(p, "Anotá qué pasa antes, durante y después de una conducta. Con varios registros se empieza a ver qué la dispara y qué la mantiene.")}
     <div class="row">
       ${letter("A", "Antecedente", "Qué pasaba justo antes: dónde, con quién, qué se dijo o se pidió.", C.sageSoft)}
       ${letter("B", "Conducta", "Qué se hizo, descripto como si lo viera una cámara.", C.sunSoft)}
       ${letter("C", "Consecuencia", "Qué pasó después: qué hicieron los demás y cómo terminó.", C.primarySoft)}
     </div>
     <div class="row small" style="gap:8mm"><span>Conducta que registro: ______________________________________________</span><span>Desde el ____ / ____</span></div>
     <table class="grid">
       <thead><tr>
         <th style="width:14%">Día y hora</th>
         <th style="width:29%">A · Antecedente</th>
         <th style="width:28%">B · Conducta</th>
         <th style="width:29%">C · Consecuencia</th>
       </tr></thead>
       <tbody>
         <tr class="example"><td>Martes 19 h</td><td>Le pido que apague la tablet para bañarse.</td><td>Grita, tira la tablet al sillón y se encierra.</td><td>Lo dejo un rato más con la tablet para que se calme.</td></tr>
         ${rows}
       </tbody>
     </table>`,
    blob("160mm", "-24mm", "70mm", C.primarySoft),
  );
}

function pensamientos(p: Printable, distortions: Distortion[]) {
  const rows = Array.from({ length: 5 })
    .map(
      () => `<tr style="height:29mm"><td></td><td></td><td></td><td></td><td></td><td></td></tr>`,
    )
    .join("");
  const p1 = page(
    p,
    `${header(p, "Cuando notes un cambio fuerte en cómo te sentís, frená y separá lo que pasó de lo que pensaste sobre eso. Después buscá una mirada más equilibrada.")}
     <table class="grid">
       <thead><tr>
         <th style="width:15%">Situación<span>Qué pasó, cuándo</span></th>
         <th style="width:19%">Pensamiento<span>Qué se me cruzó · cuánto me lo creo, de 0 a 100</span></th>
         <th style="width:14%">Emoción<span>Cuál y con qué fuerza, de 0 a 100</span></th>
         <th style="width:14%">Distorsión<span>Ver página 2</span></th>
         <th style="width:24%">Respuesta alternativa<span>Qué le diría a una amiga</span></th>
         <th style="width:14%">Después<span>Emoción, de 0 a 100</span></th>
       </tr></thead>
       <tbody>
         <tr class="example"><td>Mi jefa no me saludó al llegar.</td><td>«Está enojada conmigo, hice algo mal.» (80)</td><td>Ansiedad 70</td><td>Lectura de mente</td><td>Puede estar ocupada o con un problema suyo. Ayer me agradeció un informe.</td><td>Ansiedad 35</td></tr>
         ${rows}
       </tbody>
     </table>
     <div class="row small" style="gap:6mm;font-size:8.5pt">
       <div class="card" style="flex:1;background:${C.sand};border:none"><b style="color:${C.ink}">Preguntas que ayudan:</b> ¿Qué pruebas tengo a favor y en contra? ¿Hay otra forma de verlo? ¿Qué es lo peor, lo mejor y lo más probable?</div>
     </div>`,
    blob("158mm", "-28mm", "78mm", C.sageSoft),
  );
  const cards = distortions
    .map(
      (
        d,
        i,
      ) => `<div class="card" style="padding:3.2mm 4mm;${i % 4 === 0 || i % 4 === 3 ? `background:${C.primarySoft};border:none` : ""}">
        <h2 style="font-size:10.5pt">${esc(d.name)}</h2>
        <p class="small" style="margin-top:1mm;color:${C.ink}">${esc(d.description)}</p>
        <p class="small" style="margin-top:1mm;font-style:italic">${esc(d.example)}</p>
      </div>`,
    )
    .join("");
  const p2 = page(
    p,
    `<div class="col" style="gap:2mm"><div class="eyebrow">Página 2 · Para consultar</div><h1 style="font-size:22pt">Distorsiones más comunes<span class="dot">.</span></h1>
     <p class="lead">Son atajos que toma la mente y que suelen hacernos sentir peor. Todas las personas los usamos; reconocerlos es el primer paso para cuestionarlos.</p></div>
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:3.5mm">${cards}</div>`,
  );
  return p1 + p2;
}

function silhouette() {
  // Silueta original hecha con formas simples: primero el contorno grueso y encima el relleno
  // blanco, así quedan solas las líneas de afuera.
  const shapes = `
    <ellipse cx="100" cy="42" rx="25" ry="29"/>
    <rect x="88" y="62" width="24" height="20" rx="6"/>
    <path d="M100 76 L124 76 Q144 78 148 96 L168 192 C176 206 170 222 160 220 C150 218 150 206 154 196 L140 124 L135 196 Q137 208 133 214 L134 338 Q136 352 122 352 L110 352 Q104 350 104 340 L104 232 Q100 226 96 232 L96 340 Q96 350 90 352 L78 352 Q64 352 66 338 L67 214 Q63 208 65 196 L60 124 L46 196 C50 206 50 218 40 220 C30 222 24 206 32 192 L52 96 Q56 78 76 76 Z"/>`;
  return `<svg viewBox="0 0 200 362" style="height:100%;max-height:178mm">
    <g fill="${C.ink}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round">${shapes}</g>
    <g fill="#fff" stroke="none">${shapes}</g>
  </svg>`;
}

function mapa(p: Printable) {
  const legend = Array.from({ length: 5 })
    .map(
      () => `<div class="row" style="align-items:center;gap:3mm">
        <div style="width:11mm;height:11mm;border-radius:4px;border:1.6px dashed ${C.muted}"></div>
        <div class="write" style="flex:1;height:9mm"></div>
      </div>`,
    )
    .join("");
  return page(
    p,
    `${header(p, "Las emociones también se sienten en el cuerpo. Elegí un color para cada una y pintá en la silueta dónde la sentís y con qué fuerza.")}
     <div class="row" style="flex:1;min-height:0;gap:8mm">
       <div style="flex:1.1;display:flex;justify-content:center;align-items:center;background:${C.sand};border-radius:18px;padding:6mm 0">${silhouette()}</div>
       <div class="col" style="flex:1;gap:4mm">
         <div class="card"><h2>Mis colores</h2><p class="small" style="margin:1mm 0 3mm">Pintá el cuadrito y escribí la emoción.</p><div class="col" style="gap:2.5mm">${legend}</div></div>
         <div class="card" style="background:${C.sunSoft};border:none">
           <h2 style="font-size:11pt">Algunas pistas</h2>
           <p class="small" style="margin-top:1.5mm;color:${C.ink}">Calor en la cara, nudo en la panza, presión en el pecho, hombros duros, manos frías, piernas inquietas, ganas de llorar, cosquillas…</p>
         </div>
         <div class="card" style="flex:1;display:flex;flex-direction:column">
           <h2 style="font-size:11pt">¿Qué me avisa mi cuerpo primero?</h2>
           <div class="lines" style="margin-top:2mm"></div>
         </div>
       </div>
     </div>`,
    blob("162mm", "-26mm", "70mm", C.redSoft),
  );
}

function respiracion(p: Printable) {
  const side = (t: string, s: string) =>
    `<div style="text-align:center"><b style="font-size:10.5pt">${t}</b><div class="small">${s}</div></div>`;
  const senses = [
    ["5", "cosas que ves", C.primarySoft],
    ["4", "cosas que podés tocar", C.sageSoft],
    ["3", "sonidos que escuchás", C.sunSoft],
    ["2", "olores que sentís", C.redSoft],
    ["1", "sabor, o algo lindo que te digas", C.sand],
  ]
    .map(
      ([
        n,
        t,
        bg,
      ]) => `<div class="row" style="align-items:flex-start;gap:3mm;background:${bg};border-radius:12px;padding:2.2mm 3.5mm">
        <span style="font-size:17pt;font-weight:800;color:${C.primary};width:8mm;text-align:center;line-height:1.2">${n}</span>
        <div style="flex:1;display:flex;flex-direction:column">
          <span style="font-weight:600;font-size:9.5pt;padding-top:1.5mm">${t}</span>
          <div class="write" style="height:7mm;border-color:#0002"></div>
        </div>
      </div>`,
    )
    .join("");
  return page(
    p,
    `${header(p, "Dos ejercicios para cuando la ansiedad sube. Practicalos primero en momentos tranquilos: así, cuando los necesites, el cuerpo ya los conoce.")}
     <div class="row" style="gap:6mm;align-items:stretch">
       <div class="card" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3mm">
         <h2 style="align-self:flex-start">1 · Respiración cuadrada</h2>
         <p class="small" style="align-self:flex-start">Seguí el cuadrado con el dedo. Cada lado, 4 segundos. Repetí 4 veces.</p>
         <div style="display:grid;grid-template-columns:24mm 46mm 24mm;grid-template-rows:12mm 46mm 12mm;align-items:center;justify-items:center">
           <div></div>${side("Inhalá", "por la nariz · 4")}<div></div>
           ${side("Sostené", "4")}
           <div style="width:46mm;height:46mm;border:3.5px solid ${C.primary};border-radius:6px;position:relative;background:${C.primarySoft}">
             <div style="position:absolute;left:-7px;bottom:-7px;width:12px;height:12px;border-radius:50%;background:${C.sun}"></div>
           </div>
           ${side("Sostené", "4")}
           <div></div>${side("Exhalá", "por la boca · 4")}<div></div>
         </div>
       </div>
       <div class="card" style="flex:1.25;display:flex;flex-direction:column;gap:2.5mm">
         <h2>2 · Los cinco sentidos</h2>
         <p class="small">Mirá a tu alrededor y nombrá, sin apuro:</p>
         ${senses}
       </div>
     </div>
     <div class="card" style="display:flex;flex-direction:column">
       <h2>Mi práctica</h2>
       <table class="grid" style="margin-top:3mm">
         <thead><tr><th style="width:18%">Día</th><th style="width:22%">Ejercicio</th><th style="width:20%">Antes (0–10)</th><th style="width:20%">Después (0–10)</th><th>Notas</th></tr></thead>
         <tbody>${Array.from({ length: 7 })
           .map(() => `<tr style="height:10mm"><td></td><td></td><td></td><td></td><td></td></tr>`)
           .join("")}</tbody>
       </table>
     </div>`,
    blob("160mm", "-28mm", "76mm", C.primarySoft),
  );
}

// ───────────────────────── Render ─────────────────────────

async function main() {
  const emotions = JSON.parse(await readFile("prisma/data/emotions.json", "utf8")) as {
    families: Family[];
  };
  const distortions = JSON.parse(
    await readFile("prisma/data/distortions.json", "utf8"),
  ) as Distortion[];

  const build: Record<string, (p: Printable) => string> = {
    "diario-de-emociones": (p) => diario(p, emotions.families),
    "semaforo-de-emociones": semaforo,
    "registro-abc": abc,
    "registro-de-pensamientos": (p) => pensamientos(p, distortions),
    "mapa-corporal-de-emociones": mapa,
    "respiracion-y-anclaje": respiracion,
  };

  await mkdir(OUT, { recursive: true });
  const only = process.argv[2];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ deviceScaleFactor: 2 });
  for (const p of PRINTABLES) {
    if (only && p.slug !== only) continue;
    const html = `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><title>${esc(p.title)} · Anclaje</title><style>${CSS}</style></head><body>${build[p.slug](p)}</body></html>`;
    const page = await ctx.newPage();
    await page.setViewportSize({ width: 794, height: 1123 });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const pages = await page.locator(".page").count();
    if (pages !== p.pages) throw new Error(`${p.slug}: ${pages} páginas (esperaba ${p.pages})`);
    // Que nada se salga de la hoja.
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll(".content")].some((c) => c.scrollHeight > c.clientHeight + 2),
    );
    if (overflow) console.warn(`⚠ ${p.slug}: el contenido no entra en la hoja`);
    await page.pdf({ path: path.join(OUT, `${p.slug}.pdf`), format: "A4", printBackground: true });
    await page
      .locator(".page")
      .first()
      .screenshot({
        path: path.join(OUT, `${p.slug}.jpg`),
        type: "jpeg",
        quality: 88,
        scale: "css",
      });
    if (process.env.DEBUG_HTML) await writeFile(path.join(OUT, `${p.slug}.html`), html);
    await page.close();
    console.log(`✓ ${p.slug} (${pages} p.)`);
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
