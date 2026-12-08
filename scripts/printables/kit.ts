// Piezas compartidas de los imprimibles: colores, CSS, pie de página y encabezado.
import path from "node:path";
import { BRAND, lighthouseSvg } from "../../src/lib/brand";
import type { Printable } from "../../src/lib/printables";

export const OUT = path.resolve("public/descargas");
export const C = {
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

export type Family = {
  label: string;
  color: string;
  children: { label: string; children: string[] }[];
};
export type Distortion = { name: string; description: string; example: string };

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const CSS = `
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

export function footer(p: Printable) {
  return `<div class="footer">
    <div class="brand">${lighthouseSvg()}<span><span class="d">.</span>anclaje</span></div>
    <div class="right">
      <b>${esc(p.title)}</b> · Más material gratis en <b>anclaje.webistudio.net/recursos</b><br/>
      ${p.inApp ? `¿Preferís hacerlo desde el celu? Probá ${esc(p.inApp)} en Anclaje. · ` : ""}Licencia CC BY-NC 4.0
    </div>
  </div>`;
}

export function page(p: Printable, body: string, blobs = "") {
  return `<section class="page">${blobs}<div class="content">${body}</div>${footer(p)}</section>`;
}

export const blob = (x: string, y: string, size: string, color: string, op = 1) =>
  `<div class="blob" style="left:${x};top:${y};width:${size};height:${size};background:${color};opacity:${op}"></div>`;

export function header(p: Printable, lead: string, eyebrow = `${p.topic} · ${p.audience}`) {
  return `<div class="col" style="gap:3mm">
    <div class="eyebrow">${esc(eyebrow)}</div>
    <h1>${esc(p.title)}<span class="dot">.</span></h1>
    <p class="lead">${lead}</p>
  </div>`;
}
