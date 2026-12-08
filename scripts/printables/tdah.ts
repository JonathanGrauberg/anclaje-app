// Guía de TDAH para familias y docentes (6 hojas). Textos propios de psicoeducación general.
import type { Printable } from "../../src/lib/printables";
import { blob, C, esc, header, page } from "./kit";

const li = (items: string[]) =>
  `<ul style="display:flex;flex-direction:column;gap:1.6mm;padding-left:4.5mm;font-size:9.5pt;line-height:1.4">${items
    .map((i) => `<li>${i}</li>`)
    .join("")}</ul>`;

const box = (title: string, body: string, bg: string = "#fff", extra = "") =>
  `<div class="card" style="background:${bg};${bg !== "#fff" ? "border:none;" : ""}display:flex;flex-direction:column;gap:2mm;${extra}">
     <h2>${title}</h2>${body}
   </div>`;

const sub = (eyebrow: string, title: string, lead: string) => `<div class="col" style="gap:2mm">
    <div class="eyebrow">${esc(eyebrow)}</div>
    <h1 style="font-size:21pt">${title}<span class="dot">.</span></h1>
    <p class="lead">${lead}</p>
  </div>`;

function p1(p: Printable) {
  const myth = (m: string, f: string) => `<tr>
      <td style="width:42%;padding:2.2mm 3mm;background:${C.redSoft};border-radius:10px 0 0 10px;font-size:9pt"><b>Mito:</b> ${m}</td>
      <td style="padding:2.2mm 3mm;background:${C.greenSoft};border-radius:0 10px 10px 0;font-size:9pt"><b>En realidad:</b> ${f}</td>
    </tr>`;
  const kind = (t: string, d: string, bg: string) =>
    `<div class="card" style="flex:1;background:${bg};border:none"><h2 style="font-size:10.5pt">${t}</h2><p class="small" style="margin-top:1mm">${d}</p></div>`;
  return page(
    p,
    `${header(p, "Una guía para entender qué pasa por detrás de las conductas y acompañar mejor en casa y en la escuela. No sirve para diagnosticar: si algo de esto te suena, consultá con profesionales de la salud.")}
     ${box(
       "¿Qué es el TDAH?",
       `<p style="font-size:9.5pt;line-height:1.5">El Trastorno por Déficit de Atención e Hiperactividad es una condición del <b>neurodesarrollo</b>: el cerebro madura y organiza algunas funciones de una forma distinta. Afecta sobre todo la capacidad de <b>regular</b> la atención, el movimiento y los impulsos, no la inteligencia ni las ganas. Empieza en la infancia, aparece en más de un ámbito (casa, escuela, amistades) y muchas veces continúa en la adultez, con cambios.</p>`,
     )}
     <div class="row">
       ${kind("Predominio inatento", "Le cuesta sostener la atención, organizarse, terminar lo que empieza. Pierde cosas y parece «en otra». Suele pasar desapercibido.", C.sageSoft)}
       ${kind("Predominio hiperactivo-impulsivo", "Se mueve mucho, interrumpe, actúa antes de pensar, le cuesta esperar su turno.", C.sunSoft)}
       ${kind("Combinado", "Tiene características de los dos. Es la presentación más frecuente en consulta.", C.primarySoft)}
     </div>
     <h2>Lo que no es</h2>
     <table style="width:100%;border-collapse:separate;border-spacing:0 2mm">
       ${myth("Es falta de límites o de educación.", "Es una condición del desarrollo. Los límites ayudan, pero no lo causan ni lo curan.")}
       ${myth("Si puede estar horas con un videojuego, no tiene problemas de atención.", "Lo que le cuesta es regular la atención en tareas poco estimulantes, no prestar atención a todo.")}
       ${myth("Lo hace a propósito o es vago.", "Muchas veces sabe qué tiene que hacer, pero no logra organizarse para hacerlo.")}
       ${myth("Se pasa con la edad.", "La hiperactividad visible suele bajar; las dificultades de organización y atención pueden seguir.")}
       ${myth("Solo les pasa a los varones.", "En las chicas suele verse más el perfil inatento y se diagnostica más tarde.")}
     </table>`,
    blob("158mm", "-26mm", "76mm", C.primarySoft),
  );
}

function p2(p: Printable) {
  const ef = (t: string, d: string) =>
    `<div style="display:flex;gap:2.5mm;align-items:flex-start"><span style="flex:none;width:6mm;height:6mm;border-radius:99px;background:${C.sun};margin-top:.5mm"></span><div><b style="font-size:9.5pt">${t}</b><p class="small">${d}</p></div></div>`;
  return page(
    p,
    `${sub("Señales", "Cómo se puede ver", "Todas las chicas y los chicos se distraen o se mueven. Lo que llama la atención es que pase mucho, en varios lugares y durante meses, y que interfiera con su día a día.")}
     <div class="row">
       ${box("En casa", li(["Le cuesta arrancar y terminar tareas o rutinas, aunque sean simples.", "Hay que repetirle varias veces la misma consigna.", "Pierde o se olvida útiles, ropa, juguetes.", "Se frustra o se enoja rápido, y le cuesta calmarse.", "Interrumpe, habla mucho o le cuesta esperar.", "Las mañanas y la hora de la tarea son un campo de batalla.", "Se mueve todo el tiempo, incluso comiendo o mirando algo."]), C.sageSoft, "flex:1")}
       ${box("En el aula", li(["Se distrae con cualquier estímulo y pierde el hilo de la explicación.", "Deja actividades a medio hacer o entrega con errores por apuro.", "Le cuesta copiar del pizarrón o seguir consignas largas.", "Se levanta seguido, juega con objetos, se balancea en la silla.", "Contesta antes de que terminen la pregunta.", "Tiene conflictos con compañeros por impulsividad.", "Su rendimiento es muy desparejo de un día al otro."]), C.sunSoft, "flex:1")}
     </div>
     ${box(
       "Lo que hay por detrás: las funciones ejecutivas",
       `<p class="small">Son las habilidades que nos permiten organizarnos para lograr algo. En el TDAH maduran más despacio, por eso muchas dificultades se parecen más a «no puedo todavía» que a «no quiero».</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm;margin-top:1mm">
          ${ef("Memoria de trabajo", "Mantener en mente una consigna mientras se hace otra cosa.")}
          ${ef("Control de impulsos", "Frenar antes de actuar o de hablar.")}
          ${ef("Planificación", "Dividir una tarea en pasos y ordenarlos.")}
          ${ef("Manejo del tiempo", "Calcular cuánto lleva algo y anticiparse.")}
          ${ef("Flexibilidad", "Cambiar de actividad o de plan sin desarmarse.")}
          ${ef("Regulación emocional", "Bajar la intensidad de una emoción fuerte.")}
        </div>`,
     )}
     <p class="small" style="background:${C.sand};padding:3mm 4mm;border-radius:10px">Muchas de estas señales también aparecen con ansiedad, problemas de sueño o de audición, dificultades de aprendizaje o situaciones difíciles en la familia. Por eso el diagnóstico lo hace un equipo profesional, con información de varios ámbitos.</p>`,
    blob("-28mm", "230mm", "70mm", C.sunSoft, 0.7),
  );
}

function p3(p: Printable) {
  const step = (n: number, t: string, d: string) =>
    `<div style="display:flex;gap:3mm;align-items:flex-start"><span style="flex:none;width:7mm;height:7mm;border-radius:99px;background:${C.primary};color:#fff;font-weight:800;font-size:10pt;display:flex;align-items:center;justify-content:center">${n}</span><div><b style="font-size:9.5pt">${t}</b><p class="small">${d}</p></div></div>`;
  const tip = (t: string, d: string) =>
    `<div class="card" style="padding:3mm 4mm"><b style="font-size:9.5pt">${t}</b><p class="small" style="margin-top:.6mm">${d}</p></div>`;
  return page(
    p,
    `${sub("En casa", "Estrategias para el día a día", "No hay que aplicarlas todas. Elijan dos o tres, sosténganlas un par de semanas y vean qué cambia.")}
     ${box(
       "Cómo dar una consigna que funcione",
       `<div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm">
          ${step(1, "Acercate y buscá su mirada", "Desde otra habitación, la consigna se pierde.")}
          ${step(2, "Una cosa por vez", "«Poné los zapatos» en lugar de «preparate para salir».")}
          ${step(3, "Corta y en positivo", "Decí lo que sí tiene que hacer: «caminá» en vez de «no corras».")}
          ${step(4, "Pedile que la repita", "Así sabés que la registró.")}
          ${step(5, "Acompañá el arranque", "Empezar es lo más difícil: quedate los primeros minutos.")}
          ${step(6, "Reconocé enseguida", "Un «¡listo, gracias!» en el momento vale más que un premio a fin de mes.")}
        </div>`,
       C.primarySoft,
     )}
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm">
       ${tip("Rutinas visibles", "Una lista con dibujos o fotos de los pasos de la mañana y de la noche, a la altura de sus ojos.")}
       ${tip("Anticipar los cambios", "Avisar cinco minutos antes de terminar una actividad: «después de este capítulo, a bañarse».")}
       ${tip("Tareas en bloques cortos", "15 o 20 minutos de trabajo y una pausa con movimiento. Un temporizador ayuda a ver el tiempo.")}
       ${tip("Un lugar para cada cosa", "Una caja para la mochila, un gancho para las llaves, un lugar fijo para hacer la tarea, sin pantallas cerca.")}
       ${tip("Elogio específico", "«Guardaste los útiles sin que te lo pida» le dice qué repetir. «Sos un genio» no.")}
       ${tip("Pocas reglas, claras y sostenidas", "Mejor tres reglas que se cumplen siempre que diez que cambian según el día.")}
       ${tip("Cuerpo en movimiento", "Deporte, juego al aire libre y sueño suficiente mejoran la atención y el humor.")}
       ${tip("Separar a la persona de la conducta", "«Me enoja que tires las cosas» en lugar de «sos insoportable». Su autoestima suele estar golpeada.")}
     </div>
     <p class="small" style="background:${C.sunSoft};padding:3mm 4mm;border-radius:10px"><b>Para las personas adultas de la casa:</b> acompañar a una chica o un chico con TDAH cansa. Pedir ayuda, repartir tareas y tener momentos propios no es un lujo: es parte de poder sostenerlo.</p>`,
    blob("162mm", "-22mm", "64mm", C.sageSoft),
  );
}

function p4(p: Printable) {
  const tip = (t: string, d: string) =>
    `<div class="card" style="padding:3mm 4mm"><b style="font-size:9.5pt">${t}</b><p class="small" style="margin-top:.6mm">${d}</p></div>`;
  return page(
    p,
    `${sub("En el aula", "Estrategias para docentes", "Muchos de estos ajustes ayudan a todo el grupo, no solo a quien tiene TDAH. No requieren materiales especiales: son cambios en la forma.")}
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm">
       ${tip("Ubicación", "Cerca de la docente y lejos de puertas y ventanas. Al lado de una compañera o compañero tranquilo.")}
       ${tip("Consignas por escrito", "Además de decirlas, escribilas en el pizarrón en pasos numerados y dejalas a la vista.")}
       ${tip("Fragmentar las tareas", "Entregar una parte por vez, o marcar en la hoja hasta dónde hacer antes de mostrar.")}
       ${tip("Pausas activas", "Darle encargos con movimiento: repartir hojas, borrar el pizarrón, llevar un mensaje.")}
       ${tip("Señales acordadas", "Un gesto o una tarjeta en el banco para volver a la tarea, sin exponerlo frente al grupo.")}
       ${tip("Tiempo y formato en evaluaciones", "Tiempo extra, menos ejercicios por hoja, preguntas de a una, posibilidad de responder oralmente.")}
       ${tip("Agenda y rutinas del día", "Anotar en el pizarrón el orden de las actividades y revisar la agenda al final del día.")}
       ${tip("Reconocer el esfuerzo", "Valorar el avance respecto de sí mismo, no solo el resultado comparado con el grupo.")}
     </div>
     ${box(
       "Cuando hay un desborde",
       li([
         "Bajá la voz y el ritmo: la calma de la persona adulta es contagiosa.",
         "Ofrecé un lugar o un tiempo para calmarse, como ayuda y no como castigo.",
         "Hablá de lo que pasó después, cuando ya bajó la emoción, y en privado.",
         "Buscá juntos qué podría hacer distinto la próxima vez.",
       ]),
       C.redSoft,
     )}
     ${box(
       "Familia y escuela, en el mismo equipo",
       li([
         "Un cuaderno o un mensaje semanal breve con algo que salió bien y algo a mejorar.",
         "Acordar las mismas palabras y estrategias en casa y en el aula.",
         "Las adaptaciones (ajustes razonables) se acuerdan con el equipo de orientación de la escuela y quedan por escrito.",
       ]),
       C.primarySoft,
     )}`,
    blob("-24mm", "236mm", "64mm", C.primarySoft),
  );
}

function p5(p: Printable) {
  const block = (title: string, color: string, rows: number) =>
    `<div class="card" style="flex:1;display:flex;flex-direction:column;gap:1.5mm;border-color:${color};border-width:2px">
      <h2 style="color:${C.ink}">${title}</h2>
      ${Array.from({ length: rows })
        .map(
          () =>
            `<div style="display:flex;align-items:center;gap:3mm;height:9.4mm;border-bottom:1.2px dashed ${C.line}"><span style="width:6mm;height:6mm;border:1.6px solid ${color};border-radius:6px;flex:none"></span><span style="flex:1"></span><span style="width:14mm;height:7mm;border:1.2px dashed ${C.line};border-radius:6px;flex:none"></span></div>`,
        )
        .join("")}
    </div>`;
  return page(
    p,
    `${sub("Para completar juntos", "Mi rutina", "Escribí o dibujá cada paso. Cuando lo hagas, tachá el cuadradito. El recuadro de la derecha es para el dibujo o la hora.")}
     <div class="row small" style="gap:8mm"><span>Me llamo: __________________________________</span><span>Semana del ____ / ____</span></div>
     <div class="row" style="flex:1">
       ${block("☀ A la mañana", C.sun, 11)}
       ${block("◐ A la tarde", C.sage, 11)}
     </div>
     <div class="row">
       ${block("☾ A la noche", C.primary, 5)}
       <div class="card" style="flex:1;background:${C.sunSoft};border:none;display:flex;flex-direction:column;gap:2mm">
         <h2>Ideas para armarla</h2>
         ${li(["Entre 4 y 7 pasos por momento: menos es más.", "Usen sus palabras («mochila lista»), no las de los adultos.", "Si no lee, que dibuje o peguen fotos.", "Pónganla a la vista: en la heladera, la puerta o el espejo.", "Revísenla juntos a fin de semana y festejen lo que salió."])}
       </div>
     </div>`,
    blob("166mm", "-24mm", "60mm", C.sunSoft),
  );
}

function p6(p: Printable) {
  const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const rows = [
    "Arrancó las tareas sin mucha ayuda",
    "Terminó lo que empezó",
    "Siguió las consignas",
    "Se calmó después de enojarse",
    "Se llevó bien con otras personas",
    "Durmió bien",
  ];
  return page(
    p,
    `${sub("Para llevar a la consulta", "Registro semanal", "Marcá cómo fue cada día: ● bien, ◐ más o menos, ○ costó. Sirve para la familia y para la escuela: compartir lo mismo ayuda a ver patrones.")}
     <div class="row small" style="gap:8mm"><span>Completa: ☐ Familia ☐ Escuela</span><span>Semana del ____ / ____</span></div>
     <table class="grid">
       <thead><tr><th style="width:38%">Esta semana…</th>${days.map((d) => `<th style="text-align:center">${d}</th>`).join("")}</tr></thead>
       <tbody>${rows
         .map(
           (r) =>
             `<tr style="height:14mm"><td style="vertical-align:middle;font-size:9.5pt">${r}</td>${days.map(() => "<td></td>").join("")}</tr>`,
         )
         .join("")}</tbody>
     </table>
     <div class="row">
       <div class="card" style="flex:1"><h2 style="font-size:10.5pt">Lo que funcionó</h2><div class="lines" style="height:46mm;flex:none"></div></div>
       <div class="card" style="flex:1"><h2 style="font-size:10.5pt">Lo que costó y cuándo</h2><div class="lines" style="height:46mm;flex:none"></div></div>
     </div>
     ${box(
       "¿Cuándo consultar?",
       li([
         "Si las dificultades se ven en más de un lugar (casa, escuela, amistades) y duran más de seis meses.",
         "Si afectan su aprendizaje, sus vínculos o cómo se siente consigo misma o consigo mismo.",
         "Para empezar, podés hablar con su pediatra, que puede orientar hacia neurología infantil, psiquiatría infantil o psicología.",
         "La medicación, si hace falta, la indica y controla siempre un médico o una médica. La psicoterapia y el trabajo con la familia y la escuela son parte del tratamiento.",
       ]),
       C.primarySoft,
     )}`,
    blob("160mm", "-26mm", "70mm", C.primarySoft),
  );
}

export const tdah = (p: Printable) => [p1, p2, p3, p4, p5, p6].map((f) => f(p)).join("");
