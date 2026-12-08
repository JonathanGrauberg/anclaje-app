// Red de apoyo, comunicación en pareja y pirámide de Maslow. Textos y diseño propios.
import type { Printable } from "../../src/lib/printables";
import { blob, C, esc, header, page } from "./kit";

export type CrisisLine = { name: string; phone: string; description: string; region: string };

const li = (items: string[], size = "9.5pt") =>
  `<ul style="display:flex;flex-direction:column;gap:1.6mm;padding-left:4.5mm;font-size:${size};line-height:1.4">${items
    .map((i) => `<li>${i}</li>`)
    .join("")}</ul>`;

const sub = (eyebrow: string, title: string, lead: string) => `<div class="col" style="gap:2mm">
    <div class="eyebrow">${esc(eyebrow)}</div>
    <h1 style="font-size:21pt">${title}<span class="dot">.</span></h1>
    <p class="lead">${lead}</p>
  </div>`;

const card = (title: string, body: string, bg = "#fff", extra = "") =>
  `<div class="card" style="background:${bg};${bg !== "#fff" ? "border:none;" : ""}display:flex;flex-direction:column;gap:2mm;${extra}"><h2>${title}</h2>${body}</div>`;

const write = (label: string, lines = 1) =>
  `<div><p class="small" style="font-weight:600;color:${C.ink}">${label}</p>${'<div class="write"></div>'.repeat(lines)}</div>`;

// ───────────────────────── Red de apoyo ─────────────────────────

const HELP = [
  { key: "Escucha", color: C.primary, d: "me escucha sin juzgar" },
  { key: "Compañía", color: C.sun, d: "pasamos tiempo juntos" },
  { key: "Ayuda práctica", color: C.green, d: "me da una mano con cosas concretas" },
  { key: "Consejo", color: C.red, d: "me orienta cuando no sé qué hacer" },
  { key: "Profesional", color: "#8a7bc8", d: "psicóloga/o, médica/o, docente, etc." },
];

function redMapa(p: Printable) {
  const rings = [
    { r: 88, label: "Más lejos", bg: "#f6f2ec" },
    { r: 62, label: "Cerca", bg: C.sageSoft },
    { r: 36, label: "Muy cerca", bg: C.primarySoft },
  ];
  const svg = `<svg viewBox="-92 -92 184 184" style="width:150mm;height:150mm;align-self:center">
    ${rings.map((g) => `<circle r="${g.r}" fill="${g.bg}" stroke="${C.line}" stroke-width=".6"/>`).join("")}
    <circle r="13" fill="#fff" stroke="${C.primary}" stroke-width="1.2"/>
    <text y="-2" text-anchor="middle" font-size="5" font-weight="700" fill="${C.primary}">YO</text>
    <text y="5" text-anchor="middle" font-size="3.2" fill="${C.muted}">__________</text>
    ${rings.map((g) => `<text y="${-g.r + 5.5}" text-anchor="middle" font-size="3.6" font-weight="600" fill="${C.muted}" letter-spacing=".3">${g.label.toUpperCase()}</text>`).join("")}
    ${[30, 75, 120, 165, 210, 255, 300, 345]
      .map((a) => {
        const rad = (a * Math.PI) / 180;
        return [24.5, 49, 75]
          .map(
            (r) =>
              `<circle cx="${(Math.cos(rad) * r).toFixed(1)}" cy="${(Math.sin(rad) * r).toFixed(1)}" r="4.2" fill="#fff" stroke="${C.line}" stroke-width=".5" stroke-dasharray="1 1"/>`,
          )
          .join("");
      })
      .join("")}
  </svg>`;
  return page(
    p,
    `
    ${header(p, "Escribí tu nombre en el centro. En cada círculo, ubicá a las personas según qué tan cerca las sentís hoy: familia, amistades, compañeros, vecinos, profesionales, grupos. Al lado de cada nombre, pintá un puntito por cada tipo de ayuda que te da.")}
    ${svg}
    <div class="card" style="display:flex;flex-wrap:wrap;gap:2.5mm 6mm;padding:3.5mm 5mm">
      ${HELP.map((h) => `<span style="display:inline-flex;align-items:center;gap:2mm;font-size:9pt"><span style="width:4.5mm;height:4.5mm;border-radius:99px;background:${h.color}"></span><b>${h.key}</b> <span class="small">${h.d}</span></span>`).join("")}
    </div>
    <p class="small">No hace falta que el mapa esté lleno: a veces dos o tres personas alcanzan. Si ves que hay pocas, también es información valiosa para conversar en sesión.</p>
  `,
    blob("166mm", "-22mm", "60mm", C.sunSoft),
  );
}

function redTabla(p: Printable) {
  const rows = Array.from({ length: 9 })
    .map(
      () =>
        `<tr style="height:15mm"><td></td><td></td><td><div style="display:flex;gap:2mm">${HELP.map((h) => `<span style="width:4mm;height:4mm;border-radius:99px;border:1.4px solid ${h.color}"></span>`).join("")}</div></td><td></td></tr>`,
    )
    .join("");
  return page(
    p,
    `
    ${sub("Red de apoyo", "Quién me ayuda con qué", "Tener los datos a mano ayuda: en un mal momento, si hay que ponerse a buscar un teléfono, muchas veces no llamamos. Marcá los puntitos según el tipo de ayuda (ver colores en la primera hoja).")}
    <table class="grid">
      <thead><tr>
        <th style="width:27%">Persona<span>Nombre y quién es para mí</span></th>
        <th style="width:25%">Cómo la contacto<span>Teléfono, dónde vive, horarios</span></th>
        <th style="width:22%">Qué ayuda me da<span>Escucha · Comp. · Práctica · Consejo · Prof.</span></th>
        <th>Cuándo hablamos<span>Última vez / próxima</span></th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="row">
      ${card("Para pensar", li(["¿Hay alguien con quien me gustaría estar más cerca?", "¿Hay vínculos que hoy me hacen mal y me conviene alejar?", "¿A quién ayudo yo? La red también es lo que damos."], "9pt"), C.sunSoft, "flex:1")}
      ${card("Un paso chico", `<p class="small">Esta semana voy a escribirle o llamar a:</p><div class="write"></div><p class="small" style="margin-top:2mm">Para:</p><div class="write"></div>`, "#fff", "flex:1")}
    </div>
  `,
    blob("-26mm", "232mm", "66mm", C.primarySoft),
  );
}

function redPlan(p: Printable, lines: CrisisLine[]) {
  const step = (n: number, t: string, body: string) =>
    `<div class="card" style="display:flex;gap:3.5mm;padding:3mm 4mm">
      <span style="flex:none;width:7.5mm;height:7.5mm;border-radius:99px;background:${C.primary};color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center">${n}</span>
      <div style="flex:1;display:flex;flex-direction:column;gap:1mm"><b style="font-size:10pt">${t}</b>${body}</div>
    </div>`;
  return page(
    p,
    `
    ${sub("Plan para momentos difíciles", "Si me siento muy mal", "Completalo en un momento tranquilo, si podés con tu psicóloga o tu psicólogo. Tenelo a mano (una foto en el celu sirve) para no tener que pensar cuando cuesta pensar.")}
    ${step(1, "Mis señales de alerta", `<p class="small">Pensamientos, sensaciones o situaciones que me avisan que estoy empezando a estar mal.</p><div class="write"></div><div class="write"></div>`)}
    ${step(2, "Lo que puedo hacer yo para sentirme un poco mejor", `<p class="small">Cosas que alguna vez me ayudaron: salir a caminar, bañarme, música, respirar, escribir…</p><div class="write"></div><div class="write"></div>`)}
    ${step(3, "Personas y lugares que me distraen", `<div class="row"><div style="flex:1">${write("Persona y teléfono")}</div><div style="flex:1">${write("Lugar")}</div></div>`)}
    ${step(4, "A quién le puedo pedir ayuda", `<div class="row"><div style="flex:1">${write("Nombre y teléfono", 2)}</div><div style="flex:1">${write("Mi psicóloga/o o mi médica/o", 2)}</div></div>`)}
    ${step(5, "Cómo hago más seguro mi entorno", `<p class="small">Por ejemplo, pedirle a alguien que guarde medicamentos u objetos con los que me podría lastimar.</p><div class="write"></div>`)}
    <div class="card" style="background:${C.redSoft};border:none;padding:3.5mm 5mm">
      <h2 style="font-size:11pt">Líneas de ayuda gratuitas</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5mm 6mm;margin-top:2mm">
        ${lines
          .slice(0, 4)
          .map(
            (l) =>
              `<p style="font-size:9pt"><b style="font-size:10.5pt">${esc(l.phone)}</b> · ${esc(l.name)}<br/><span class="small">${esc(l.description)} ${esc(l.region)}.</span></p>`,
          )
          .join("")}
      </div>
      <p class="small" style="margin-top:2mm">Si estás en peligro ahora, llamá al 911 o andá a la guardia del hospital más cercano.</p>
    </div>
  `,
    blob("160mm", "-26mm", "70mm", C.redSoft, 0.8),
  );
}

export const redDeApoyo = (lines: CrisisLine[]) => (p: Printable) =>
  redMapa(p) + redTabla(p) + redPlan(p, lines);

// ───────────────────────── Comunicación en pareja ─────────────────────────

function parejaP1(p: Printable) {
  const pat = (t: string, d: string, a: string, ad: string) => `<tr>
      <td style="width:50%;padding:2.6mm 3.5mm;background:${C.redSoft};border-radius:10px 0 0 10px;vertical-align:top"><b style="font-size:10pt">${t}</b><p class="small">${d}</p></td>
      <td style="padding:2.6mm 3.5mm;background:${C.greenSoft};border-radius:0 10px 10px 0;vertical-align:top"><b style="font-size:10pt">${a}</b><p class="small">${ad}</p></td>
    </tr>`;
  return page(
    p,
    `${header(p, "Herramientas para hablar y escucharse mejor. Muchas discusiones se traban más por la forma que por el tema: cuando cambia la forma, el tema se puede conversar.")}
     <div class="row">
       ${card("Lo que sí ayuda", li(["Hablar de una cosa por vez.", "Describir lo que pasó en lugar de juzgar a la otra persona.", "Decir lo que necesito, no solo lo que me molesta.", "Escuchar para entender, no para contestar.", "Elegir el momento: no a la salida del trabajo ni delante de otros."]), C.primarySoft, "flex:1")}
       ${card("Lo que suele empeorar", li(["Sacar temas viejos («y aquella vez…»).", "Los «siempre» y «nunca».", "Hablar por la otra persona («vos lo hacés porque…»).", "Ironías, gestos de desprecio, levantar la voz.", "Irse sin decir nada o castigar con silencio."]), C.sunSoft, "flex:1")}
     </div>
     <h2>Cuatro patrones que desgastan y qué probar en su lugar</h2>
     <p class="small" style="margin-top:-2mm">El psicólogo John Gottman estudió durante décadas cómo discuten las parejas. Estos son los patrones que más se asocian con el desgaste, con una alternativa para cada uno.</p>
     <table style="width:100%;border-collapse:separate;border-spacing:0 2mm">
       ${pat("Crítica", "Atacar cómo es la otra persona: «sos un desastre, nunca te acordás de nada».", "Queja sobre un hecho + pedido", "«Hoy no se sacó la basura y me molestó. ¿Lo podés hacer mañana?»")}
       ${pat("Desprecio", "Burla, sarcasmo, poner los ojos en blanco, sentirse superior.", "Aprecio y respeto", "Buscar a propósito lo que valoro de la otra persona y decirlo.")}
       ${pat("Actitud defensiva", "Justificarse o devolver la culpa: «¿y vos qué?».", "Hacerme cargo de mi parte", "«Tenés razón en que llegué tarde. Perdón.» Aunque sea una parte chica.")}
       ${pat("Evasión", "Cerrarse, no contestar, irse en medio de la charla.", "Pausa acordada", "Avisar que necesito un rato y volver a la conversación (ver hoja 3).")}
     </table>
     ${card("Antes de una charla difícil", `<div style="display:grid;grid-template-columns:1fr 1fr;gap:1.6mm 6mm;font-size:9.5pt">${["¿Es un buen momento para los dos?", "¿Sé qué quiero pedir, no solo qué me molesta?", "¿Estoy lo bastante calmada/o para escuchar?", "¿Puedo empezar por algo que valoro?"].map((t) => `<span>☐ ${t}</span>`).join("")}</div>`, C.sand)}`,
    blob("158mm", "-26mm", "74mm", C.primarySoft),
  );
}

function parejaP2(p: Printable) {
  const ex = (from: string, to: string) =>
    `<tr><td style="padding:2.4mm 3mm;border-bottom:1.2px solid ${C.line};font-size:9pt;color:${C.muted}">${from}</td><td style="padding:2.4mm 3mm;border-bottom:1.2px solid ${C.line};font-size:9pt">${to}</td></tr>`;
  const part = (n: string, t: string, d: string, bg: string) =>
    `<div style="flex:1;background:${bg};border-radius:12px;padding:3mm"><b style="font-size:9.5pt">${n} ${t}</b><p class="small">${d}</p></div>`;
  return page(
    p,
    `${sub("Hablar", "Mensajes en primera persona", "En lugar de hablar de lo que la otra persona es o hace mal, hablo de lo que me pasa a mí. Es más difícil de discutir y más fácil de escuchar.")}
     <div class="row">
       ${part("1.", "Cuando…", "Un hecho concreto, sin adjetivos.", C.sageSoft)}
       ${part("2.", "Me siento…", "La emoción, con una palabra.", C.sunSoft)}
       ${part("3.", "Porque…", "Lo que es importante para mí.", C.primarySoft)}
       ${part("4.", "Me gustaría…", "Un pedido posible y concreto.", C.greenSoft)}
     </div>
     <table style="width:100%;border-collapse:collapse">
       <thead><tr><th style="text-align:left;font-size:9pt;padding:2mm 3mm;color:${C.muted}">En vez de…</th><th style="text-align:left;font-size:9pt;padding:2mm 3mm;color:${C.primary}">Probá…</th></tr></thead>
       <tbody>
         ${ex("«Nunca me escuchás.»", "«Cuando miro que estás con el celular mientras te cuento algo, me siento sola, porque necesito sentir que te importa. ¿Podemos hablar sin pantallas un rato?»")}
         ${ex("«Sos un egoísta, solo pensás en vos.»", "«Cuando decidiste el finde sin preguntarme, me enojé, porque me gusta que planeemos juntos. La próxima, ¿lo charlamos antes?»")}
         ${ex("«Hacé lo que quieras, total…»", "«Cuando decidimos sin hablarlo, me siento afuera. Me gustaría que lo pensemos juntos, aunque después hagamos lo que vos proponés.»")}
         ${ex("«Siempre llegás tarde.»", "«Cuando llegás más tarde de lo que dijiste y no avisás, me preocupo. Me gustaría que me mandes un mensaje.»")}
       </tbody>
     </table>
     <div class="row">
       ${card(
         "Escuchar",
         `<p class="small">Escuchar bien no es estar de acuerdo: es entender cómo lo vive la otra persona.</p>${li(["Dejá lo que estás haciendo y mirá a quien habla.", "No interrumpas ni prepares la respuesta.", "Repetí con tus palabras: «Lo que entiendo es que…».", "Preguntá: «¿Es así? ¿Hay algo más?».", "Recién después, contá tu mirada."], "9pt")}<p class="small" style="margin-top:2mm"><b>Frases que ayudan:</b> «Tiene sentido que te hayas sentido así». «No lo había pensado de esa forma». «¿Qué necesitarías de mí?».</p>`,
         C.primarySoft,
         "flex:1",
       )}
       ${card(
         "Ahora vos",
         `<p class="small">Pensá en algo que te molestó esta semana y armá tu mensaje.</p>${write("Cuando…", 2)}${write("Me siento…")}${write("Porque…", 2)}${write("Me gustaría…", 2)}`,
         "#fff",
         "flex:1",
       )}
     </div>`,
    blob("-24mm", "236mm", "64mm", C.sunSoft),
  );
}

function parejaP3(p: Printable) {
  const lvl = (color: string, t: string, d: string, what: string) =>
    `<div style="display:flex;gap:4mm;align-items:stretch">
      <div style="width:12mm;border-radius:10px;background:${color};flex:none"></div>
      <div class="card" style="flex:1;padding:3mm 4mm"><b style="font-size:10pt">${t}</b><p class="small">${d}</p><p style="font-size:9pt;margin-top:1mm"><b>Qué hacer:</b> ${what}</p></div>
    </div>`;
  return page(
    p,
    `${sub("Frenar a tiempo", "Cuando la discusión escala", "Con el enojo muy alto, el cuerpo se pone en modo defensa: el corazón se acelera y cuesta pensar y escuchar. Seguir discutiendo así casi nunca resuelve nada. Una pausa acordada no es irse: es volver mejor.")}
     ${lvl(C.green, "Verde: se puede hablar", "Hay diferencias, pero nos escuchamos.", "Seguir, con mensajes en primera persona.")}
     ${lvl(C.sun, "Amarillo: subiendo", "Subimos la voz, interrumpimos, aparecen los «siempre» y «nunca».", "Bajar el ritmo, respirar, volver a un solo tema.")}
     ${lvl(C.red, "Rojo: desborde", "Gritos, insultos, ganas de irse o de lastimar con palabras.", "Pausa. Ya.")}
     ${card(
       "Nuestro acuerdo de pausa",
       `<p class="small">Complétenlo juntos en un momento tranquilo.</p>
        <div class="row"><div style="flex:1">${write("La palabra o el gesto para pedir la pausa")}</div><div style="flex:1">${write("Cuánto dura (recomendado: 20 a 30 min)")}</div></div>
        <div class="row"><div style="flex:1">${write("Qué hace cada uno mientras tanto")}</div><div style="flex:1">${write("Cómo y cuándo retomamos")}</div></div>`,
       C.primarySoft,
     )}
     <div class="row">
       ${card("Durante la pausa", li(["Hacé algo que te calme: caminar, respirar, ducharte.", "Evitá repasar la discusión en tu cabeza ni preparar argumentos.", "No es momento de mensajes por el celu."], "9pt"), C.sunSoft, "flex:1")}
       ${card("Al volver", li(["Empieza quien pidió la pausa.", "Arranquen por lo que entendieron de la otra persona.", "Si vuelve a escalar, otra pausa. Está bien."], "9pt"), C.greenSoft, "flex:1")}
     </div>
     <p class="small" style="background:${C.redSoft};padding:3mm 4mm;border-radius:10px"><b>Importante:</b> estas herramientas son para conflictos entre iguales. Si hay miedo, amenazas, control, golpes o cualquier forma de violencia, no es un problema de comunicación. Podés llamar gratis a la <b>línea 144</b> (las 24 h, todo el país) o al 911 si hay peligro.</p>`,
    blob("162mm", "-24mm", "62mm", C.sageSoft),
  );
}

function parejaP4(p: Printable) {
  const q = (n: number, t: string) =>
    `<div style="display:flex;gap:3mm;align-items:flex-start;font-size:9.5pt"><span style="flex:none;width:6.5mm;height:6.5mm;border-radius:99px;background:${C.sunSoft};font-weight:700;display:flex;align-items:center;justify-content:center;font-size:9pt">${n}</span><span>${t}</span></div>`;
  return page(
    p,
    `${sub("De a dos", "Nuestra conversación semanal", "Veinte minutos por semana, sin pantallas y sin otros temas. No es para resolver todo: es para mantenerse al día con lo que le pasa a la otra persona antes de que se acumule.")}
     ${card(
       "Las preguntas (por turnos: una habla, la otra escucha)",
       `<div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm">
          ${q(1, "¿Qué fue lo mejor de tu semana?")}
          ${q(2, "¿Qué te preocupa o te está costando?")}
          ${q(3, "¿Hubo algún momento en que te sentiste cerca mío?")}
          ${q(4, "¿Hubo algo que hice que te dolió o te molestó?")}
          ${q(5, "¿Qué necesitarías de mí esta semana?")}
          ${q(6, "¿Qué plan te gustaría que hagamos juntos?")}
        </div>`,
       C.primarySoft,
     )}
     <div class="row" style="flex:1">
       <div class="card" style="flex:1;display:flex;flex-direction:column;gap:2mm">
         <h2>Tres cosas que valoro de vos</h2>
         <p class="small">Concretas y recientes: «me gustó cómo…».</p>
         ${'<div class="write"></div>'.repeat(5)}
         <h2 style="margin-top:3mm">Algo que me gustaría pedirte</h2>
         <p class="small">Un pedido chico, posible, en primera persona.</p>
         ${'<div class="write"></div>'.repeat(3)}
       </div>
       <div class="card" style="flex:1;display:flex;flex-direction:column;gap:2mm">
         <h2>Tres cosas que valoro de vos</h2>
         <p class="small">Concretas y recientes: «me gustó cómo…».</p>
         ${'<div class="write"></div>'.repeat(5)}
         <h2 style="margin-top:3mm">Algo que me gustaría pedirte</h2>
         <p class="small">Un pedido chico, posible, en primera persona.</p>
         ${'<div class="write"></div>'.repeat(3)}
       </div>
     </div>
     <p class="small" style="background:${C.sand};padding:3mm 4mm;border-radius:10px">Si después de probar un tiempo las discusiones siguen igual, una terapia de pareja puede ayudar a destrabar lo que se repite. Pedir ayuda no es fracasar.</p>`,
    blob("-22mm", "-24mm", "60mm", C.sunSoft, 0.8),
  );
}

export const pareja = (p: Printable) =>
  [parejaP1, parejaP2, parejaP3, parejaP4].map((f) => f(p)).join("");

// ───────────────────────── Maslow ─────────────────────────

const LEVELS = [
  {
    t: "Autorrealización",
    d: "Desarrollar lo propio: crear, aprender, darle sentido a lo que hago.",
    ex: "Un proyecto, un hobby, un valor que guía mis decisiones.",
    c: "#8a7bc8",
  },
  {
    t: "Reconocimiento",
    d: "Sentirme capaz y valorada/o, por mí y por otros.",
    ex: "Logros, respeto, confianza en lo que hago.",
    c: C.red,
  },
  {
    t: "Pertenencia",
    d: "Vínculos de afecto, amistad, pareja, grupo.",
    ex: "Alguien con quien hablar, un grupo donde soy parte.",
    c: C.sun,
  },
  {
    t: "Seguridad",
    d: "Estabilidad, protección, un mínimo de previsibilidad.",
    ex: "Un lugar donde vivir, ingresos, salud, no sentir peligro.",
    c: C.green,
  },
  {
    t: "Fisiológicas",
    d: "Lo que el cuerpo necesita para funcionar.",
    ex: "Dormir, comer, descansar, moverse, tener abrigo.",
    c: C.primary,
  },
];

function pyramid(levels: typeof LEVELS, labels: boolean, h = 120) {
  const W = 200;
  const step = h / levels.length;
  return `<svg viewBox="0 0 ${W} ${h}" style="width:100%;height:auto">
    ${levels
      .map((l, i) => {
        const y0 = i * step;
        const y1 = y0 + step;
        const MIN = 26;
        const half0 = MIN + (y0 / h) * (W / 2 - MIN);
        const half1 = MIN + (y1 / h) * (W / 2 - MIN);
        const cx = W / 2;
        const pts = `${cx - half0},${y0 + 0.8} ${cx + half0},${y0 + 0.8} ${cx + half1},${y1 - 0.8} ${cx - half1},${y1 - 0.8}`;
        const fill = labels ? l.c : "#fff";
        return `<polygon points="${pts}" fill="${fill}" fill-opacity="${labels ? 0.9 : 1}" stroke="${labels ? "none" : C.line}" stroke-width=".8"/>
          ${labels ? `<text x="${cx}" y="${y0 + step / 2 + 2.2}" text-anchor="middle" font-size="${i === 0 ? 5.6 : 6.4}" font-weight="700" fill="#fff">${l.t}</text>` : `<text x="${cx}" y="${y0 + step * 0.62}" text-anchor="middle" font-size="5" font-weight="700" fill="${C.muted}">${l.t}</text>`}`;
      })
      .join("")}
  </svg>`;
}

function maslowP1(p: Printable) {
  return page(
    p,
    `${header(p, "El psicólogo Abraham Maslow (1943) propuso que las necesidades humanas se pueden ordenar en niveles. Cuando las de la base están muy descuidadas, cuesta ocuparse de las de arriba. Sirve como mapa para preguntarse: ¿qué me está faltando?")}
     <div class="row" style="align-items:center;gap:6mm">
       <div style="flex:1.15">${pyramid(LEVELS, true, 160)}</div>
       <div class="col" style="flex:1;gap:2.4mm">
         ${LEVELS.map(
           (l) =>
             `<div style="display:flex;gap:2.5mm"><span style="flex:none;width:3.5mm;border-radius:99px;background:${l.c}"></span><div><b style="font-size:10pt">${l.t}</b><p class="small">${l.d}</p><p class="small" style="font-style:italic">Ej.: ${l.ex}</p></div></div>`,
         ).join("")}
       </div>
     </div>
     <div class="row">
       ${card("Para usar en sesión", li(["¿En qué nivel estoy poniendo más energía hoy?", "¿Hay alguna necesidad de la base muy descuidada (sueño, comida, plata, seguridad)?", "¿Qué necesidad estoy intentando cubrir con una conducta que me hace mal?"], "9pt"), C.primarySoft, "flex:1")}
       ${card("Sus límites", li(["No es una escalera rígida: se pueden buscar varias necesidades a la vez.", "El orden cambia según la persona, la cultura y el momento de la vida.", "Es un modelo para pensar, no una medición ni un diagnóstico."], "9pt"), C.sunSoft, "flex:1")}
     </div>`,
    blob("160mm", "-24mm", "70mm", C.sunSoft),
  );
}

function maslowP2(p: Printable) {
  const rows = [...LEVELS]
    .map(
      (l) => `<tr style="height:19mm">
      <td style="vertical-align:middle"><span style="display:inline-block;width:3mm;height:3mm;border-radius:99px;background:${l.c};margin-right:2mm"></span><b>${l.t}</b></td>
      <td style="vertical-align:middle"><div style="display:flex;justify-content:space-between;font-size:8pt;color:${C.muted}">${Array.from({ length: 11 }, (_, n) => `<span style="width:4.6mm;height:4.6mm;border:1px solid ${C.line};border-radius:99px;display:flex;align-items:center;justify-content:center;font-size:6.5pt">${n}</span>`).join("")}</div></td>
      <td></td><td></td>
    </tr>`,
    )
    .join("");
  return page(
    p,
    `${sub("Para completar", "Mi pirámide", "Escribí dentro de cada nivel qué tenés hoy que lo cubre. Después, en la tabla, marcá cómo está cada necesidad de 0 (muy descuidada) a 10 (muy cubierta) y anotá un paso chico para cuidarla.")}
     <div style="padding:0 16mm">${pyramid(LEVELS, false, 112)}</div>
     <table class="grid">
       <thead><tr><th style="width:22%">Necesidad</th><th style="width:34%">¿Cómo está hoy? (0 a 10)</th><th style="width:26%">Qué la cubre hoy</th><th>Un paso chico</th></tr></thead>
       <tbody>${rows}</tbody>
     </table>
     <div class="row small" style="gap:8mm"><span>Fecha: ____ / ____ / ______</span><span>La vuelvo a completar el: ____ / ____</span></div>`,
    blob("-26mm", "-26mm", "62mm", C.primarySoft, 0.7),
  );
}

export const maslow = (p: Printable) => maslowP1(p) + maslowP2(p);
