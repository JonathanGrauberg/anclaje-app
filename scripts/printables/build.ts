// Genera los imprimibles de /recursos (PDF A4 + vista previa JPG) en public/descargas/.
// Uso: npx tsx scripts/printables/build.ts   (usa el Chromium de Playwright)
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import { PRINTABLES, type Printable } from "../../src/lib/printables";

import { blob, C, CSS, esc, header, OUT, page, type Distortion, type Family } from "./kit";
import { BINGO_VARIANTS } from "../../src/lib/bingo";
import { craving, mitos } from "./consultas";
import { bingo } from "./bingo";
import { neurona, sopa } from "./juegos";
import { tdah } from "./tdah";
import { maslow, pareja, redDeApoyo, type CrisisLine } from "./vinculos";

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

function silhouette(maxH = "178mm") {
  // Silueta original hecha con formas simples: primero el contorno grueso y encima el relleno
  // blanco, así quedan solas las líneas de afuera.
  const shapes = `
    <ellipse cx="100" cy="42" rx="25" ry="29"/>
    <rect x="88" y="62" width="24" height="20" rx="6"/>
    <path d="M100 76 L124 76 Q144 78 148 96 L168 192 C176 206 170 222 160 220 C150 218 150 206 154 196 L140 124 L135 196 Q137 208 133 214 L134 338 Q136 352 122 352 L110 352 Q104 350 104 340 L104 232 Q100 226 96 232 L96 340 Q96 350 90 352 L78 352 Q64 352 66 338 L67 214 Q63 208 65 196 L60 124 L46 196 C50 206 50 218 40 220 C30 222 24 206 32 192 L52 96 Q56 78 76 76 Z"/>`;
  return `<svg viewBox="0 0 200 362" style="height:100%;max-height:${maxH}">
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
  const p1 = page(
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
  return p1 + mapaHoy(p) + mapaAntesDespues(p) + mapaGuia(p);
}

const pageTitle = (eyebrow: string, title: string, lead: string) =>
  `<div class="col" style="gap:2mm"><div class="eyebrow">${eyebrow}</div><h1 style="font-size:22pt">${title}<span class="dot">.</span></h1><p class="lead">${lead}</p></div>`;

const scale010 = (label: string) =>
  `<div class="row" style="align-items:center;gap:2.2mm"><b style="font-size:9.5pt;margin-right:2mm">${label}</b>${Array.from(
    { length: 11 },
    (_, i) =>
      `<span style="width:6.6mm;height:6.6mm;border-radius:99px;border:1.3px solid ${C.line};display:flex;align-items:center;justify-content:center;font-size:8pt;color:${C.muted}">${i}</span>`,
  ).join("")}</div>`;

const field = (label: string, flex = 1) =>
  `<div class="row" style="flex:${flex};align-items:flex-end;gap:2mm"><b style="font-size:9.5pt">${label}</b><div class="write" style="flex:1"></div></div>`;

function mapaHoy(p: Printable) {
  const key = (bg: string, t: string, d: string) =>
    `<div class="row" style="align-items:center;gap:3mm"><span style="flex:none;width:9mm;height:9mm;border-radius:99px;background:${bg};border:1.3px solid ${C.line}"></span><div><b style="font-size:9.5pt">${t}</b><div class="small">${d}</div></div></div>`;
  const words = [
    "calor",
    "frío",
    "nudo",
    "presión",
    "cosquilleo",
    "temblor",
    "pesadez",
    "vacío",
    "mandíbula apretada",
    "corazón rápido",
    "respiración corta",
    "ganas de moverme",
    "cansancio",
    "panza revuelta",
  ]
    .map(
      (w) =>
        `<span style="background:#fff;border-radius:99px;padding:1mm 2.6mm;font-size:8.5pt">${w}</span>`,
    )
    .join("");
  return page(
    p,
    `${pageTitle("Página 2 · Para un momento puntual", "Mi mapa de hoy", "Para completar después de una situación que te movió. No hace falta ser exacto: alcanza con marcar lo que notaste.")}
     <div class="row" style="gap:6mm">${field("Emoción", 1.4)}${field("Fecha")}</div>
     <div class="row">${field("¿Qué pasó?")}</div>
     <div class="row" style="flex:1;min-height:0;gap:7mm">
       <div style="flex:1;display:flex;justify-content:center;align-items:center;background:${C.sand};border-radius:18px;padding:5mm 0">${silhouette("150mm")}</div>
       <div class="col" style="flex:1.05;gap:3.5mm">
         <div class="card col" style="gap:2.5mm"><h2 style="font-size:11pt">Cómo marcarlo</h2>
           ${key(C.red, "Color cálido", "se encendió: calor, tensión, aceleración")}
           ${key("#8fb4d9", "Color frío", "se apagó: frío, flojedad, vacío")}
           ${key("#fff", "Sin pintar", "estuvo como siempre")}
         </div>
         <div class="card" style="background:${C.sunSoft};border:none"><h2 style="font-size:11pt">Palabras que pueden ayudar</h2><div style="display:flex;flex-wrap:wrap;gap:1.5mm;margin-top:2mm">${words}</div></div>
         <div class="card" style="flex:1;display:flex;flex-direction:column"><h2 style="font-size:11pt">¿Qué hice con eso? ¿Me sirvió?</h2><div class="lines" style="margin-top:2mm"></div></div>
       </div>
     </div>
     ${scale010("¿Qué tan fuerte fue?")}`,
    blob("166mm", "-24mm", "64mm", C.sunSoft),
  );
}

function mapaAntesDespues(p: Printable) {
  const side = (t: string, bg: string) =>
    `<div class="col" style="flex:1;gap:2.5mm;align-items:center"><b style="font-size:12pt">${t}</b><div style="width:100%;flex:1;min-height:0;display:flex;justify-content:center;align-items:center;background:${bg};border-radius:18px;padding:5mm 0">${silhouette("118mm")}</div></div>`;
  return page(
    p,
    `${pageTitle("Página 3 · Para practicar", "Antes y después", "Marcá cómo estaba el cuerpo antes de usar una estrategia de calma y cómo quedó después. Sirve para descubrir qué te funciona a vos.")}
     <div class="row" style="gap:6mm">${field("Emoción", 1.4)}${field("Fecha")}</div>
     <div class="row" style="flex:1;min-height:0;gap:6mm">${side("Antes", C.redSoft)}${side("Después", C.sageSoft)}</div>
     <div class="row" style="gap:6mm">${field("Estrategia que usé", 1.4)}${field("¿Cuánto tiempo?")}</div>
     <div class="col" style="gap:2.5mm">${scale010("Intensidad antes")}${scale010("Intensidad después")}</div>
     <div class="card" style="background:${C.primarySoft};border:none"><p class="small" style="color:${C.ink}"><b>Ideas para probar:</b> respirar lento contando hasta cuatro, apretar y soltar los puños, tomar agua fría, caminar un rato, nombrar cinco cosas que ves, abrazar a alguien o a una almohada, escuchar una canción.</p></div>`,
    blob("166mm", "-24mm", "64mm", C.sageSoft),
  );
}

function mapaGuia(p: Printable) {
  const q = (items: string[]) =>
    `<ul style="padding-left:4.5mm;font-size:9.5pt;line-height:1.5;display:flex;flex-direction:column;gap:1.2mm">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  return page(
    p,
    `${pageTitle("Página 4 · Para quien acompaña", "Por qué mirar el cuerpo", "Muchas veces el cuerpo avisa antes de que podamos ponerle nombre a lo que sentimos. Aprender a leer esas señales da tiempo para elegir qué hacer.")}
     <div class="card col" style="gap:2mm">
       <h2>Lo que dice la investigación</h2>
       <p style="font-size:9.5pt;line-height:1.5">En un estudio con cientos de personas de Finlandia, Suecia y Taiwán, se les pidió que pintaran en una silueta dónde sentían más o menos actividad al pensar en distintas emociones. Los mapas de cada emoción resultaron bastante diferentes entre sí y parecidos entre culturas. Por ejemplo, el enojo y el miedo se concentraban en el pecho y la parte de arriba; la alegría y el amor se sentían en casi todo el cuerpo; la tristeza aparecía con menos actividad en brazos y piernas.</p>
       <p class="small">Nummenmaa, L., Glerean, E., Hari, R. y Hietanen, J. K. (2014). Bodily maps of emotions. <i>PNAS</i>, 111(2), 646-651. Son promedios: el mapa de cada persona es propio y ninguno está mal.</p>
     </div>
     <div class="row">
       <div class="card col" style="flex:1;gap:2mm;background:${C.sunSoft};border:none"><h2>Con chicas y chicos</h2>${q(
         [
           "¿De qué color es el enojo para vos? ¿Y dónde vive?",
           "Si el miedo fuera un animal, ¿en qué parte del cuerpo se escondería?",
           "Jueguen a mostrar una emoción solo con el cuerpo y adivinar cuál es.",
           "Usen stickers, plastilina o papel picado si pintar les cuesta.",
         ],
       )}</div>
       <div class="card col" style="flex:1;gap:2mm;background:${C.primarySoft};border:none"><h2>Con adolescentes y adultos</h2>${q(
         [
           "¿Cuál es la primera señal que aparece? ¿Y cuál la más fuerte?",
           "¿Hay emociones que se sienten parecido en el cuerpo?",
           "¿Qué zona se relaja primero cuando algo te calma?",
           "Comparen mapas de distintos días para ver patrones.",
         ],
       )}</div>
     </div>
     <div class="card col" style="gap:2mm"><h2>Para tener en cuenta</h2>${q([
       "No hay respuestas correctas: es un registro, no una evaluación.",
       "Si alguien no encuentra nada en el cuerpo, también es información. Se puede volver a probar otro día.",
       "Dolores intensos, persistentes o nuevos conviene consultarlos con un médico o una médica.",
       "Las hojas 2 y 3 se pueden imprimir varias veces y armar una carpeta.",
     ])}</div>
     <div class="card col" style="flex:1;gap:2.5mm;background:${C.redSoft};border:none"><h2>Mis primeras señales</h2><p class="small" style="color:${C.ink}">Después de completar algunos mapas, anotá lo que se repite. Es tu sistema de alarma personal.</p>
       ${["Cuando me enojo, lo primero que noto es", "Cuando tengo miedo o ansiedad, noto", "Cuando estoy triste, noto", "Cuando estoy tranquilo o tranquila, noto"].map((t) => `<div class="row">${field(t)}</div>`).join("")}
     </div>`,
    blob("166mm", "-24mm", "64mm", C.primarySoft),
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

  const crisis = JSON.parse(await readFile("prisma/data/crisis-lines.json", "utf8")) as {
    lines: CrisisLine[];
  };

  const build: Record<string, (p: Printable) => string> = {
    "diario-de-emociones": (p) => diario(p, emotions.families),
    "semaforo-de-emociones": semaforo,
    "registro-abc": abc,
    "registro-de-pensamientos": (p) => pensamientos(p, distortions),
    "mapa-corporal-de-emociones": mapa,
    "respiracion-y-anclaje": respiracion,
    "guia-tdah-familias-y-docentes": tdah,
    "mapa-de-red-de-apoyo": redDeApoyo(crisis.lines),
    "comunicacion-en-pareja": pareja,
    "piramide-de-maslow": maslow,
    "partes-de-la-neurona": neurona,
    "sopa-de-letras-emociones": sopa,
    "termometro-del-craving": craving,
    "mitos-y-realidades-de-la-terapia": mitos,
  };

  await mkdir(OUT, { recursive: true });
  const only = process.argv[2];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ deviceScaleFactor: 2 });
  for (const p of PRINTABLES) {
    if (only && p.slug !== only) continue;
    // Un PDF por versión (el bingo) o uno solo. La vista previa sale de la primera versión.
    const jobs = p.variants
      ? p.variants.map((v, i) => ({
          file: `${p.slug}-${v.key}`,
          pages: v.pages,
          body: bingo(BINGO_VARIANTS.find((b) => b.key === v.key)!)(p),
          preview: i === 0 ? 1 : -1,
        }))
      : [{ file: p.slug, pages: p.pages, body: build[p.slug]!(p), preview: 0 }];
    for (const job of jobs) {
      const html = `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><title>${esc(p.title)} · Anclaje</title><style>${CSS}</style></head><body>${job.body}</body></html>`;
      const page = await ctx.newPage();
      await page.setViewportSize({ width: 794, height: 1123 });
      await page.setContent(html, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const pages = await page.locator(".page").count();
      if (pages !== job.pages)
        throw new Error(`${job.file}: ${pages} páginas (esperaba ${job.pages})`);
      // Que nada se salga de la hoja.
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll(".content")].some((c) => c.scrollHeight > c.clientHeight + 2),
      );
      if (overflow) console.warn(`⚠ ${job.file}: el contenido no entra en la hoja`);
      await page.pdf({
        path: path.join(OUT, `${job.file}.pdf`),
        format: "A4",
        printBackground: true,
      });
      if (job.preview >= 0)
        await page
          .locator(".page")
          .nth(job.preview)
          .screenshot({
            path: path.join(OUT, `${p.slug}.jpg`),
            type: "jpeg",
            quality: 88,
            scale: "css",
          });
      if (process.env.DEBUG_HTML) await writeFile(path.join(OUT, `${job.file}.html`), html);
      await page.close();
      console.log(`✓ ${job.file} (${pages} p.)`);
    }
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
