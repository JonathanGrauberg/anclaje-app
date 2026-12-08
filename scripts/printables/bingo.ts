// Bingo de emociones: instrucciones, 30 cartones (dos por hoja) y fichas para recortar.
import { BINGO_FREE, bingoCards, type BingoVariant } from "../../src/lib/bingo";
import type { Printable } from "../../src/lib/printables";
import { blob, C, esc, header, page } from "./kit";

const CARDS = 30;
const TINTS = [C.sageSoft, C.sunSoft, C.primarySoft, C.redSoft, C.greenSoft];

function intro(p: Printable, v: BingoVariant) {
  const step = (n: number, t: string, d: string) =>
    `<div style="display:flex;gap:3mm;align-items:flex-start"><span style="flex:none;width:7.5mm;height:7.5mm;border-radius:99px;background:${C.primary};color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">${n}</span><div><b style="font-size:10pt">${t}</b><p class="small">${d}</p></div></div>`;
  return page(
    p,
    `${header(p, `En lugar de números se cantan emociones. Cada ficha trae una pregunta para conversar: el juego es la excusa para hablar de lo que sentimos. Versión: <b>${esc(v.label)}</b>.`, `${p.topic} · ${v.label}`)}
     <div class="card" style="background:${C.primarySoft};border:none;display:flex;flex-direction:column;gap:3.5mm">
       <h2>Cómo se juega</h2>
       ${step(1, "Repartí los cartones", `Este PDF trae ${CARDS} cartones distintos, dos por hoja (hojas 2 a 16). Imprimí solo las que necesites: uno por persona.`)}
       ${step(2, "Recortá las fichas", "Están en las últimas hojas. Doblalas y ponelas en una bolsa o una caja. También podés sacarlas desde el celu en anclaje.webistudio.net/recursos/bingo-de-emociones.")}
       ${step(3, "Cantá una ficha", "Leé la emoción en voz alta y, después, su pregunta. Quien tenga esa emoción en el cartón, la marca.")}
       ${step(4, "Conversen", "Quien quiera, responde la pregunta. Nadie está obligado a contar: también se puede pasar.")}
       ${step(5, "¡Bingo!", v.side === 5 ? "Acuerden antes si gana quien completa una línea, las cuatro esquinas o el cartón entero. El casillero del centro es libre." : "Acuerden antes si gana quien completa una línea o el cartón entero.")}
     </div>
     <div class="row">
       <div class="card" style="flex:1;display:flex;flex-direction:column;gap:2mm">
         <h2>Para quien coordina</h2>
         <ul style="padding-left:4.5mm;font-size:9pt;line-height:1.45;display:flex;flex-direction:column;gap:1.2mm">
           <li>Antes de empezar, acuerden que lo que se cuenta queda en el grupo.</li>
           <li>Si alguien se angustia, frená el juego y acompañá: es más importante que terminar.</li>
           <li>Validá todas las respuestas. No hay emociones buenas ni malas: todas avisan algo.</li>
           <li>Con grupos grandes, que respondan dos o tres personas por ficha.</li>
         </ul>
       </div>
       <div class="card" style="flex:1;background:${C.sunSoft};border:none;display:flex;flex-direction:column;gap:2mm">
         <h2>Variantes</h2>
         <ul style="padding-left:4.5mm;font-size:9pt;line-height:1.45;display:flex;flex-direction:column;gap:1.2mm">
           <li><b>Mímica:</b> en vez de leer la emoción, alguien la actúa y el resto adivina.</li>
           <li><b>Cuerpo:</b> al marcar una emoción, señalar dónde se siente en el cuerpo.</li>
           <li><b>Termómetro:</b> contar cuánto la sintieron esta semana, de 0 a 10.</li>
         </ul>
       </div>
     </div>`,
    blob("160mm", "-26mm", "72mm", C.sunSoft),
  );
}

function cardHtml(rows: string[][], n: number, side: number) {
  const cell = side === 5 ? 33 : 41;
  return `<div style="flex:1;display:flex;flex-direction:column;gap:2.5mm;align-items:center;justify-content:center">
    <div style="display:flex;justify-content:space-between;align-items:baseline;width:${cell * side}mm">
      <b style="font-size:13pt;letter-spacing:-.01em">Bingo de emociones<span style="color:${C.sun}">.</span></b>
      <span style="font-size:10pt;font-weight:700;color:${C.primary}">Cartón ${String(n).padStart(2, "0")}</span>
    </div>
    <table style="border-collapse:separate;border-spacing:1.4mm;margin:-1.4mm">
      ${rows
        .map(
          (row, r) =>
            `<tr>${row
              .map((w, c) => {
                const free = w === BINGO_FREE;
                const bg = free ? C.primary : TINTS[(r * side + c + n) % TINTS.length]!;
                const fs = w.length > 11 ? 8 : w.length > 8 ? 9 : 10.5;
                return `<td style="width:${cell - 1.4}mm;height:${(cell - 1.4) * 0.62}mm;border-radius:10px;background:${bg};text-align:center;vertical-align:middle;font-weight:700;font-size:${free ? 10 : fs}pt;color:${free ? "#fff" : C.ink};padding:0 1mm">${free ? "★ LIBRE" : esc(w)}</td>`;
              })
              .join("")}</tr>`,
        )
        .join("")}
    </table>
  </div>`;
}

function cardPages(p: Printable, v: BingoVariant) {
  const cards = bingoCards(v, CARDS, v.side * 1000 + 7);
  const out: string[] = [];
  for (let i = 0; i < cards.length; i += 2) {
    out.push(
      page(
        p,
        `${cardHtml(cards[i]!, i + 1, v.side)}
         <div style="border-top:1.4px dashed ${C.line};position:relative"><span style="position:absolute;left:0;top:-2.4mm;background:#fff;padding-right:2mm;font-size:8pt;color:${C.muted}">✂ recortar</span></div>
         ${cardHtml(cards[i + 1]!, i + 2, v.side)}`,
      ),
    );
  }
  return out.join("");
}

function chipPages(p: Printable, v: BingoVariant) {
  const PER = 15;
  const out: string[] = [];
  for (let i = 0; i < v.chips.length; i += PER) {
    const chunk = v.chips.slice(i, i + PER);
    out.push(
      page(
        p,
        `<div class="row" style="justify-content:space-between;align-items:baseline"><h2>Fichas para recortar</h2><span class="small">Hoja ${i / PER + 1} de ${Math.ceil(v.chips.length / PER)} · ${esc(v.label)}</span></div>
         <div style="flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(5,1fr);border:1.4px dashed ${C.line};border-radius:6px">
           ${Array.from({ length: PER })
             .map((_, k) => {
               const chip = chunk[k];
               return `<div style="border-right:${k % 3 < 2 ? `1.4px dashed ${C.line}` : "none"};border-bottom:${k < PER - 3 ? `1.4px dashed ${C.line}` : "none"};padding:4mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm;text-align:center">
                 ${chip ? `<span style="width:8mm;height:1.6mm;border-radius:99px;background:${TINTS[(i + k) % TINTS.length]}"></span><b style="font-size:13pt">${esc(chip.word)}</b><span style="font-size:8.5pt;color:${C.muted};line-height:1.35">${esc(chip.question)}</span>` : ""}
               </div>`;
             })
             .join("")}
         </div>`,
      ),
    );
  }
  return out.join("");
}

export const bingo = (v: BingoVariant) => (p: Printable) =>
  intro(p, v) + cardPages(p, v) + chipPages(p, v);
