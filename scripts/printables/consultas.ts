// Termómetro del deseo de consumo y mitos y realidades de la terapia. Textos y diseño propios.
import type { Printable } from "../../src/lib/printables";
import { blob, C, esc, header, page } from "./kit";

const sub = (eyebrow: string, title: string, lead: string) => `<div class="col" style="gap:2mm">
    <div class="eyebrow">${esc(eyebrow)}</div>
    <h1 style="font-size:21pt">${title}<span class="dot">.</span></h1>
    <p class="lead">${lead}</p>
  </div>`;

const ul = (items: string[], size = 9) =>
  `<ul style="padding-left:4.5mm;font-size:${size}pt;line-height:1.45;display:flex;flex-direction:column;gap:1mm">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

const box = (label: string) =>
  `<span style="flex:none;width:4mm;height:4mm;border:1.3px solid ${C.muted};border-radius:3px;display:inline-block"></span><span>${label}</span>`;

// ───────────────────────── Termómetro del craving ─────────────────────────

const ZONES = [
  {
    from: 8,
    to: 10,
    color: C.red,
    soft: C.redSoft,
    name: "Zona roja · 8 a 10",
    feel: "Cuesta pensar en otra cosa. El cuerpo apura: inquietud, ansiedad, sensación de que no se aguanta.",
    todo: "Alejate ya del lugar o de lo que dispara. Llamá a alguien de tu lista. No tomes decisiones ahora: esperá a que baje.",
  },
  {
    from: 4,
    to: 7,
    color: C.sun,
    soft: C.sunSoft,
    name: "Zona amarilla · 4 a 7",
    feel: "Las ganas se notan y vuelven. Aparecen pensamientos del tipo «solo una vez» o «me lo merezco».",
    todo: "Demorá 15 minutos y mirá el reloj. Hacé algo con las manos o con el cuerpo. Repasá tus motivos para cambiar.",
  },
  {
    from: 0,
    to: 3,
    color: C.green,
    soft: C.greenSoft,
    name: "Zona verde · 0 a 3",
    feel: "Las ganas están lejos o no están. Podés pensar con claridad.",
    todo: "Es el mejor momento para planificar: anotá tus disparadores y prepará qué vas a hacer la próxima vez.",
  },
];

function thermometer() {
  const H = 250;
  const top = 12;
  const step = H / 10;
  const y = (n: number) => top + (10 - n) * step;
  // Rojo de 7,5 a 10, amarillo de 3,5 a 7,5 y verde hasta el bulbo.
  const band = (y1: number, y2: number, fill: string) =>
    `<rect x="34" y="${y1}" width="32" height="${y2 - y1}" fill="${fill}"/>`;
  const bands =
    band(top - 8, y(7.5), C.red) +
    band(y(7.5), y(3.5), C.sun) +
    band(y(3.5), H + top + 30, C.green);
  const ticks = Array.from({ length: 11 }, (_, n) => {
    const yy = y(n);
    return `<line x1="70" y1="${yy}" x2="80" y2="${yy}" stroke="${C.ink}" stroke-width="1.4"/><text x="86" y="${yy + 4}" font-size="12" font-weight="700" fill="${C.ink}">${n}</text>`;
  }).join("");
  return `<svg viewBox="0 0 110 ${H + 70}" style="height:100%;max-height:150mm">
    <defs><clipPath id="tube"><rect x="34" y="${top - 8}" width="32" height="${H + 16}" rx="16"/></clipPath></defs>
    <g clip-path="url(#tube)">${bands}</g>
    <rect x="34" y="${top - 8}" width="32" height="${H + 30}" rx="16" fill="none" stroke="${C.ink}" stroke-width="2.4"/>
    <circle cx="50" cy="${H + top + 26}" r="26" fill="none" stroke="${C.ink}" stroke-width="2.4"/>
    <circle cx="50" cy="${H + top + 26}" r="24.8" fill="${C.green}"/>
    <rect x="35.2" y="${H + top - 2}" width="29.6" height="16" fill="${C.green}"/>
    ${ticks}
  </svg>`;
}

function cravingIntro(p: Printable) {
  const zone = (z: (typeof ZONES)[number]) =>
    `<div class="card" style="background:${z.soft};border:none;display:flex;flex-direction:column;gap:1.5mm">
      <div class="row" style="align-items:center;gap:2.5mm"><span style="width:4mm;height:4mm;border-radius:99px;background:${z.color}"></span><b style="font-size:10.5pt">${z.name}</b></div>
      <p style="font-size:9pt;line-height:1.45"><b>Qué noto:</b> ${z.feel}</p>
      <p style="font-size:9pt;line-height:1.45"><b>Qué hago:</b> ${z.todo}</p>
    </div>`;
  return page(
    p,
    `${header(p, "Las ganas de consumir (el <i>craving</i>) no son una orden: suben, llegan a un pico y bajan, como una ola. Medirlas ayuda a verlas venir y a elegir qué hacer en cada momento.")}
     <div class="row" style="flex:1;min-height:0;gap:6mm">
       <div style="flex:none;width:52mm;display:flex;justify-content:center;align-items:center;background:${C.sand};border-radius:18px;padding:5mm 0">${thermometer()}</div>
       <div class="col" style="flex:1;gap:3.5mm">${ZONES.map(zone).join("")}
         <div class="card" style="flex:1;display:flex;flex-direction:column;gap:1.5mm">
           <h2 style="font-size:11pt">Para recordar</h2>
           ${ul([
             "Si no se alimentan, las ganas bajan solas. Cada vez que esperás, el cerebro aprende que se puede.",
             "Tener ganas no es recaer. Las ganas son esperables, sobre todo al principio.",
             "Si consumiste, no se pierde todo lo hecho: es información para ajustar el plan.",
             "Los disparadores más comunes son lugares, personas, horarios y emociones como el aburrimiento, el enojo o la tristeza. Conocer los tuyos es la mitad del trabajo.",
             "Cuidar lo básico ayuda: dormir, comer a horario y no quedarse con hambre, cansancio o soledad por mucho tiempo.",
           ])}
           <p class="small" style="margin-top:auto">El termómetro no reemplaza un tratamiento: es una herramienta para trabajar con tu terapeuta.</p>
         </div>
       </div>
     </div>`,
    blob("160mm", "-26mm", "72mm", C.redSoft),
  );
}

function cravingLog(p: Printable) {
  const rows = Array.from({ length: 9 }, () => `<tr>${"<td></td>".repeat(6)}</tr>`).join("");
  return page(
    p,
    `${sub("Página 2 · Registro", "Mi registro de ganas", "Anotá cada vez que aparezcan las ganas, aunque no hayas consumido. Con el tiempo vas a ver patrones: horarios, lugares, personas o emociones que se repiten.")}
     <table class="grid">
       <thead><tr>
         <th style="width:15%">Día y hora</th>
         <th style="width:19%">Dónde y con quién<span>situación</span></th>
         <th style="width:19%">Qué lo disparó<span>emoción, pensamiento, algo que vi</span></th>
         <th style="width:10%">Ganas<span>0 a 10</span></th>
         <th style="width:25%">Qué hice<span>y cuánto duró</span></th>
         <th style="width:12%">Ganas después<span>0 a 10</span></th>
       </tr></thead>
       <tbody>
         <tr class="example" style="height:16.5mm"><td>Viernes 19 h</td><td>Volviendo del trabajo, solo</td><td>Cansancio, pasé por donde compraba</td><td>7</td><td>Llamé a mi hermana y me quedé hablando. Unos 20 min.</td><td>3</td></tr>
         ${rows.replace(/<tr>/g, '<tr style="height:16.5mm">')}
       </tbody>
     </table>
     <div class="card" style="background:${C.primarySoft};border:none"><p class="small" style="color:${C.ink}"><b>Para mirar al final de la semana:</b> ¿en qué momentos aparecieron más? ¿Qué estrategia bajó más el número? Llevalo a la próxima sesión.</p></div>`,
    blob("166mm", "-24mm", "64mm", C.sunSoft),
  );
}

function cravingPlan(p: Printable) {
  const strategies = [
    "Esperar 15 minutos antes de decidir",
    "Llamar o escribirle a alguien",
    "Salir del lugar o cambiar de ambiente",
    "Moverme: caminar, ordenar, entrenar",
    "Comer algo o tomar agua",
    "Darme una ducha",
    "Respirar lento contando hasta cuatro",
    "Leer mis motivos para cambiar",
    "Distraerme con algo que me guste",
    "Imaginar la ola: subir, llegar arriba y bajar",
  ]
    .map((s) => `<div class="row" style="align-items:center;gap:2mm;font-size:9pt">${box(s)}</div>`)
    .join("");
  const field = (t: string, n = 3) =>
    `<div class="card col" style="gap:1.5mm"><h2 style="font-size:10.5pt">${t}</h2>${'<div class="write" style="height:7mm"></div>'.repeat(n)}</div>`;
  return page(
    p,
    `${sub("Página 3 · Mi plan", "Mi plan para cuando aparezcan las ganas", "Armalo en un momento de zona verde, con calma. Tenelo a mano: en la billetera, en la heladera o con una foto en el celu.")}
     <div class="row">
       <div class="col" style="flex:1;gap:3.5mm">
         ${field("Lo que suele disparar mis ganas", 3)}
         ${field("Las primeras señales que noto", 2)}
         ${field("Mis motivos para cambiar", 3)}
       </div>
       <div class="col" style="flex:1;gap:3.5mm">
         <div class="card col" style="gap:2mm;background:${C.sageSoft};border:none"><h2 style="font-size:10.5pt">Lo que me ayuda</h2><p class="small" style="color:${C.ink}">Marcá las que te sirven y sumá las tuyas.</p>${strategies}<div class="write" style="height:7mm"></div></div>
       </div>
     </div>
     <div class="card col" style="gap:2mm">
       <h2 style="font-size:10.5pt">A quién puedo llamar</h2>
       <div class="row" style="gap:6mm">${Array.from({ length: 3 }, () => `<div class="col" style="flex:1;gap:1mm"><div class="write" style="height:7mm"></div><span class="small">Nombre y teléfono</span></div>`).join("")}</div>
     </div>
     <div class="card" style="background:${C.primarySoft};border:none;display:flex;flex-direction:column;gap:1mm">
       <b style="font-size:10pt">Línea 141 de SEDRONAR</b>
       <p class="small" style="color:${C.ink}">Atención gratuita, anónima y confidencial sobre consumos, las 24 horas, en todo el país. Si hay riesgo para tu vida o la de otra persona, llamá al 911 o al 107.</p>
     </div>
     <div class="card col" style="flex:1;gap:2mm;background:${C.sunSoft};border:none">
       <h2 style="font-size:10.5pt">Si consumí, ¿qué hago después?</h2>
       ${ul([
         "No te castigues: la culpa intensa suele empujar a consumir de nuevo.",
         "Contale a alguien de confianza o a tu terapeuta.",
         "Anotá qué pasó antes, como en el registro: es información valiosa.",
         "Volvé al plan hoy mismo. No hace falta esperar al lunes.",
       ])}
       
     </div>`,
    blob("166mm", "-24mm", "64mm", C.sageSoft),
  );
}

export const craving = (p: Printable) => cravingIntro(p) + cravingLog(p) + cravingPlan(p);

// ───────────────────────── Mitos y realidades de la terapia ─────────────────────────

const MYTHS: [string, string][] = [
  [
    "Ir al psicólogo es para gente que está loca.",
    "Se consulta por duelos, estrés, ansiedad, problemas de pareja, decisiones difíciles o para conocerse más. Cuidar la salud mental es como cuidar la física.",
  ],
  [
    "Hay que estar muy mal para empezar.",
    "También se puede consultar para prevenir, para atravesar un cambio o cuando algo se repite y no sabés por qué. Consultar a tiempo suele hacer todo más corto.",
  ],
  [
    "Con hablar con amigos alcanza.",
    "Los amigos sostienen y eso es muy valioso. La terapia suma una escucha profesional, confidencial, sin juicio y con herramientas para lo que te pasa.",
  ],
  [
    "Pedir ayuda es de débiles.",
    "Pedir ayuda requiere coraje. Reconocer que algo nos supera es un acto de cuidado, no una falla.",
  ],
  [
    "El psicólogo te dice qué tenés que hacer.",
    "No da órdenes ni consejos de manual: te ayuda a pensar, a entender lo que te pasa y a encontrar tus propias respuestas.",
  ],
  [
    "La terapia dura toda la vida.",
    "Depende del motivo y del enfoque. Hay tratamientos breves y otros más largos. Podés hablar de objetivos y plazos desde el principio.",
  ],
  [
    "En terapia te van a medicar.",
    "Los psicólogos no recetan. Si hiciera falta medicación, se habla y se trabaja junto a un psiquiatra, siempre con tu acuerdo.",
  ],
  [
    "Lo que cuento puede llegar a otras personas.",
    "Rige el secreto profesional. Solo tiene excepciones muy puntuales, como un riesgo grave para tu vida o la de otros, y aun así se cuida tu intimidad.",
  ],
  [
    "Si no me sentí bien en las primeras sesiones, la terapia no sirve.",
    "El vínculo con quien te atiende es clave. Se puede decir qué no te está funcionando o buscar a otro profesional: no es fracasar.",
  ],
  [
    "La terapia online no es terapia de verdad.",
    "Para muchos motivos de consulta funciona muy bien. Lo importante es tener un lugar privado, buena conexión y la misma constancia que en el consultorio.",
  ],
];

function mythCard([myth, reality]: [string, string], i: number) {
  return `<div class="card" style="display:flex;flex-direction:column;gap:2mm;padding:3.5mm 4.5mm">
    <div class="row" style="gap:2mm;align-items:flex-start"><span class="pill" style="flex:none;background:${C.redSoft};color:#b4513f">Mito ${i + 1}</span><b style="font-size:9.5pt;line-height:1.35">«${esc(myth)}»</b></div>
    <div class="row" style="gap:2mm;align-items:flex-start"><span class="pill" style="flex:none;background:${C.greenSoft};color:#3d7a54">Realidad</span><p style="font-size:8.8pt;line-height:1.45">${esc(reality)}</p></div>
  </div>`;
}

function mitosPage1(p: Printable) {
  return page(
    p,
    `${header(p, "Muchas personas postergan la consulta por ideas que circulan sobre la terapia. Acá van algunas de las más comunes y lo que pasa en realidad.")}
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:3.5mm">${MYTHS.slice(0, 6).map(mythCard).join("")}</div>
     <div class="row">
       <div class="card col" style="flex:1;gap:2mm;background:${C.primarySoft};border:none">
         <h2 style="font-size:11pt">Puede ser buen momento para consultar si…</h2>
         ${ul([
           "algo te preocupa o te angustia desde hace semanas;",
           "cambió tu sueño, tu apetito o tus ganas de hacer cosas;",
           "te cuesta sostener el trabajo, el estudio o los vínculos;",
           "estás atravesando una pérdida, una separación o un cambio grande;",
           "alguien que te quiere te lo sugirió más de una vez.",
         ])}
       </div>
       <div class="card col" style="flex:1;gap:2mm;background:${C.sageSoft};border:none">
         <h2 style="font-size:11pt">Dónde buscar</h2>
         ${ul([
           "Tu obra social o prepaga: pedí la cartilla de salud mental.",
           "Hospitales públicos y centros de salud de tu barrio.",
           "Servicios de atención de universidades, muchas veces a bajo costo.",
           "El colegio de psicólogos de tu provincia.",
           "Tu médico o médica de cabecera, que puede recomendarte a alguien.",
         ])}
       </div>
     </div>
     <div class="card" style="background:${C.sunSoft};border:none;margin-top:auto"><p style="font-size:9.5pt;line-height:1.45"><b>¿Te identificaste con alguno?</b> Es muy común. Podés llevar esta hoja a tu primera consulta y hablar de lo que te generaba dudas.</p></div>`,
    blob("160mm", "-26mm", "72mm", C.primarySoft),
  );
}

function mitosPage2(p: Printable) {
  const questions = [
    "¿Cómo trabajás? ¿Qué enfoque usás?",
    "¿Cada cuánto serían las sesiones y cuánto duran?",
    "¿Cuánto cuesta? ¿Atendés por obra social o prepaga?",
    "¿Qué pasa si tengo que cancelar una sesión?",
    "¿Cómo nos comunicamos entre sesiones?",
    "¿Cómo vamos a saber si estoy mejorando?",
  ];
  return page(
    p,
    `${sub("Página 2 · Antes de empezar", "Más mitos y la primera sesión", "Algunas ideas más, qué esperar del primer encuentro y preguntas que podés hacer sin vergüenza.")}
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:3.5mm">${MYTHS.slice(6)
       .map((m, i) => mythCard(m, i + 6))
       .join("")}</div>
     <div class="row">
       <div class="card col" style="flex:1;gap:2mm;background:${C.primarySoft};border:none">
         <h2 style="font-size:11pt">En la primera sesión</h2>
         ${ul([
           "Se habla de qué te trae y qué esperás de la terapia.",
           "Te pueden preguntar por tu historia, tu familia y tu día a día.",
           "Se acuerdan la frecuencia, los honorarios y el encuadre.",
           "Contás lo que quieras, a tu ritmo. No hay respuestas correctas.",
           "Está bien salir con más preguntas que respuestas.",
         ])}
       </div>
       <div class="card col" style="flex:1;gap:2mm;background:${C.sageSoft};border:none">
         <h2 style="font-size:11pt">Preguntas que podés hacer</h2>
         ${ul(questions)}
       </div>
     </div>
     <div class="card" style="flex:1;display:flex;flex-direction:column">
       <h2 style="font-size:11pt">Lo que quiero llevar a la primera sesión</h2>
       <div class="lines" style="margin-top:2mm"></div>
     </div>`,
    blob("166mm", "-24mm", "64mm", C.sunSoft),
  );
}

export const mitos = (p: Printable) => mitosPage1(p) + mitosPage2(p);
