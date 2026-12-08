// Imprimibles propios de Anclaje (/recursos). Textos y diseño originales; las técnicas son
// herramientas clínicas clásicas de uso común. Los PDF se generan con
// `npx tsx scripts/printables/build.ts` y quedan en public/descargas/.
// Licencia: CC BY-NC 4.0 (se pueden imprimir y compartir sin fines comerciales, citando Anclaje).

export type Printable = {
  slug: string;
  title: string;
  /** Para Google y la tarjeta (≈150 caracteres). */
  description: string;
  topic:
    | "Emociones"
    | "Pensamientos"
    | "Conducta"
    | "Ansiedad"
    | "Vínculos"
    | "Psicoeducación"
    | "Consumos"
    | "Juegos";
  audience: string;
  pages: number;
  /** Párrafos de "Para qué sirve". */
  about: string[];
  /** Pasos de "Cómo usarlo". */
  howTo: string[];
  /** Qué parte de la app hace lo mismo en el celular (si hay). */
  inApp?: string;
  /** Versiones del mismo material (cada una es un PDF aparte: {slug}-{key}.pdf). */
  variants?: { key: string; label: string; pages: number }[];
};

export const PRINTABLES: Printable[] = [
  {
    slug: "diario-de-emociones",
    title: "Diario de emociones",
    description:
      "Hoja semanal para anotar qué pasó, qué sentiste y qué hiciste, con más de 100 palabras para ponerle nombre a lo que sentís. PDF gratis para imprimir.",
    topic: "Emociones",
    audience: "Adolescentes y adultos",
    pages: 2,
    about: [
      "Ponerle nombre a una emoción ya ayuda a regularla. Este diario propone anotar momentos concretos de la semana: qué pasó, qué se sintió, con qué intensidad y qué se hizo después.",
      "La primera hoja trae las seis familias de emociones con palabras más finas, para cuando «mal» o «bien» quedan cortos. La segunda es el registro semanal.",
    ],
    howTo: [
      "Anotá cerca del momento, aunque sea con pocas palabras.",
      "Buscá en la lista la palabra que mejor describe lo que sentiste. Puede haber más de una.",
      "Puntuá la intensidad de 0 (nada) a 10 (lo más fuerte).",
      "Llevalo a la sesión: los patrones aparecen cuando se mira la semana entera.",
    ],
    inApp: "la rueda de las emociones",
  },
  {
    slug: "semaforo-de-emociones",
    title: "Semáforo de emociones",
    description:
      "Para chicas y chicos: rojo para frenar, amarillo para pensar y verde para elegir qué hacer. Con espacio para armar su propio semáforo. PDF gratis.",
    topic: "Emociones",
    audience: "Niñas y niños (6 a 12 años)",
    pages: 1,
    about: [
      "El semáforo traduce la regulación emocional a algo que las chicas y los chicos ya conocen: cuando la emoción está muy fuerte (rojo) primero se frena, después se piensa (amarillo) y recién ahí se elige qué hacer (verde).",
      "La hoja tiene una parte explicativa y otra para completar con sus propias señales del cuerpo y sus propias ideas.",
    ],
    howTo: [
      "Leanlo juntos y preguntá cuándo se sintió «en rojo» la última vez.",
      "Que complete qué le pasa en el cuerpo en cada color, con sus palabras o con dibujos.",
      "Armen juntos una lista corta de cosas que le ayudan a pasar del rojo al amarillo.",
      "Pegalo en un lugar visible de la casa o de la escuela.",
    ],
  },
  {
    slug: "registro-abc",
    title: "Registro ABC de conducta",
    description:
      "Hoja para el análisis funcional: antecedente, conducta y consecuencia, con un ejemplo resuelto. Útil en consultorio, con familias y en la escuela. PDF gratis.",
    topic: "Conducta",
    audience: "Familias, docentes y adultos",
    pages: 1,
    about: [
      "El registro ABC ordena lo que pasa alrededor de una conducta: qué vino antes (A, antecedente), qué se hizo (B, conducta) y qué pasó después (C, consecuencia). Con varios registros se ve qué la dispara y qué la mantiene.",
      "Sirve para registrar la conducta propia o, en el caso de familias y docentes, la de una niña o un niño.",
    ],
    howTo: [
      "Elegí una sola conducta para registrar y describila de forma observable.",
      "Anotá cada vez que aparece, lo más cerca posible del momento.",
      "En la consecuencia incluí lo que hicieron los demás y lo que pasó con la emoción.",
      "Después de una o dos semanas, revisen juntos qué se repite.",
    ],
  },
  {
    slug: "registro-de-pensamientos",
    title: "Registro de pensamientos",
    description:
      "Registro de pensamientos de TCC: situación, pensamiento automático, emoción, distorsión y respuesta alternativa. Incluye las 10 distorsiones más comunes. PDF gratis.",
    topic: "Pensamientos",
    audience: "Adolescentes y adultos",
    pages: 2,
    about: [
      "El registro de pensamientos es una de las herramientas centrales de la terapia cognitivo-conductual: ayuda a separar lo que pasó de lo que se pensó sobre eso, y a buscar una mirada más equilibrada.",
      "La primera hoja es el registro en columnas; la segunda explica las distorsiones cognitivas más comunes, con ejemplos.",
    ],
    howTo: [
      "Cuando notes un cambio fuerte de emoción, anotá la situación en pocas palabras.",
      "Escribí el pensamiento tal como apareció y cuánto te lo creíste (0 a 100).",
      "Fijate en la segunda hoja si encaja con alguna distorsión.",
      "Buscá una respuesta alternativa y volvé a puntuar la emoción.",
    ],
    inApp: "el autorregistro",
  },
  {
    slug: "mapa-corporal-de-emociones",
    title: "Mapa corporal de emociones",
    description:
      "Siluetas para pintar dónde se siente cada emoción en el cuerpo: mapa de colores, mapa de hoy, antes y después, y guía para conversar. Para chicos, adolescentes y adultos. PDF gratis.",
    topic: "Emociones",
    audience: "Todas las edades",
    pages: 4,
    about: [
      "Las emociones se sienten en el cuerpo antes de que se puedan nombrar: un nudo en la panza, calor en la cara, peso en los hombros. El mapa corporal ayuda a reconocer esas señales.",
      "Trae cuatro hojas: el mapa con colores para varias emociones, «Mi mapa de hoy» para una situación puntual, «Antes y después» para ver qué estrategia de calma funciona, y una guía con lo que dice la investigación y preguntas para conversar.",
    ],
    howTo: [
      "Elegí hasta cinco emociones y asignale un color a cada una en las referencias.",
      "Pensá en una situación reciente en la que sentiste cada una.",
      "Pintá en la silueta dónde la sentiste y con qué intensidad.",
      "Conversen sobre las señales: son las primeras alertas para usar una estrategia de calma.",
    ],
  },
  {
    slug: "respiracion-y-anclaje",
    title: "Respiración cuadrada y 5-4-3-2-1",
    description:
      "Dos técnicas para momentos de ansiedad: la respiración cuadrada (4-4-4-4) y el ejercicio de los cinco sentidos 5-4-3-2-1, con espacio para practicar. PDF gratis.",
    topic: "Ansiedad",
    audience: "Adolescentes y adultos",
    pages: 1,
    about: [
      "Cuando la ansiedad sube, el cuerpo se acelera. La respiración cuadrada propone un ritmo lento y parejo; el 5-4-3-2-1 lleva la atención a lo que está pasando ahora, a través de los sentidos.",
      "Las dos se pueden hacer en cualquier lugar y sin que nadie lo note. Funcionan mejor si se practican antes, en momentos tranquilos.",
    ],
    howTo: [
      "Practicá una vez por día en un momento tranquilo, durante una semana.",
      "En la respiración, seguí el cuadrado con el dedo: cada lado son 4 segundos.",
      "En el 5-4-3-2-1, nombrá en voz baja o por escrito lo que encontrás con cada sentido.",
      "Anotá cómo estabas antes y después, de 0 a 10.",
    ],
    inApp: "el plan de calma",
  },
  {
    slug: "guia-tdah-familias-y-docentes",
    title: "Guía de TDAH para familias y docentes",
    description:
      "Guía de 6 hojas: qué es y qué no es el TDAH, señales en casa y en el aula, estrategias concretas, rutina visual y registro de observación. PDF gratis.",
    topic: "Psicoeducación",
    audience: "Familias y docentes",
    pages: 6,
    about: [
      "Una guía para acompañar a chicas y chicos con TDAH (o con sospecha de TDAH) en casa y en la escuela: explica qué está pasando por detrás de las conductas y propone estrategias concretas para el día a día.",
      "Incluye una rutina visual para completar con la chica o el chico y un registro semanal para que la familia y la escuela miren lo mismo. Es material de psicoeducación: no sirve para diagnosticar ni reemplaza una evaluación profesional.",
    ],
    howTo: [
      "Leanla con calma, de a una hoja. No hace falta aplicar todo junto.",
      "Elijan dos o tres estrategias para probar durante dos semanas.",
      "Completen la rutina visual junto con la chica o el chico, con sus palabras o dibujos.",
      "Usen el registro semanal para llevar a la consulta lo que ven en casa y en el aula.",
    ],
  },
  {
    slug: "mapa-de-red-de-apoyo",
    title: "Mapa de mi red de apoyo",
    description:
      "Círculos para ubicar a las personas que te acompañan, qué ayuda te da cada una y un plan para momentos difíciles con líneas de ayuda. 3 hojas, PDF gratis.",
    topic: "Vínculos",
    audience: "Adolescentes y adultos",
    pages: 3,
    about: [
      "Cuando estamos mal, cuesta acordarse de quién está. Este mapa ayuda a verlo en una hoja: quiénes están más cerca, quiénes un poco más lejos y qué tipo de ayuda puede dar cada persona.",
      "La última hoja es un plan para momentos difíciles: señales de alerta, qué puedo hacer, a quién llamo y las líneas de ayuda gratuitas de Argentina.",
    ],
    howTo: [
      "Escribí tu nombre en el centro y ubicá a las personas según qué tan cerca las sentís hoy.",
      "Marcá con colores qué tipo de ayuda te da cada una.",
      "Completá la tabla con cómo contactarlas: en un mal momento no hay que buscar nada.",
      "Guardá el plan en un lugar a mano y revisalo cada tanto.",
    ],
  },
  {
    slug: "comunicacion-en-pareja",
    title: "Comunicación en pareja",
    description:
      "Escucha activa, mensajes en primera persona, cómo pedir sin reprochar y cómo frenar una discusión que escala, con ejercicios para hacer de a dos. 4 hojas, PDF gratis.",
    topic: "Vínculos",
    audience: "Parejas",
    pages: 4,
    about: [
      "Muchas discusiones de pareja no se trancan por el tema sino por la forma: reproches, defensas, silencios. Este material propone herramientas concretas para hablar y escucharse mejor.",
      "Trae ejemplos para transformar reproches en pedidos, un acuerdo para pausar las discusiones que escalan y una conversación semanal guiada. No está pensado para situaciones de violencia: en ese caso, la prioridad es la seguridad (línea 144).",
    ],
    howTo: [
      "Léanlo juntos o cada uno por su lado y después conversen qué les resonó.",
      "Practiquen los mensajes en primera persona con temas chicos antes que con los grandes.",
      "Acuerden la pausa en un momento tranquilo, no en medio de una discusión.",
      "Prueben la conversación semanal durante un mes.",
    ],
  },
  {
    slug: "piramide-de-maslow",
    title: "Pirámide de Maslow",
    description:
      "La pirámide de necesidades explicada para usar en sesión, con ejemplos de cada nivel y una hoja para armar tu propia pirámide y elegir por dónde empezar. PDF gratis.",
    topic: "Psicoeducación",
    audience: "Adolescentes y adultos",
    pages: 2,
    about: [
      "Abraham Maslow propuso ordenar las necesidades humanas en niveles: las fisiológicas, la seguridad, la pertenencia, el reconocimiento y la autorrealización. Es un modelo simple que ayuda a pensar qué está faltando cuando algo no anda.",
      "La primera hoja explica cada nivel con ejemplos y aclara sus límites (no es una escalera rígida). La segunda es para completar: cómo está cada necesidad hoy y un paso chico para cuidarla.",
    ],
    howTo: [
      "Leé los niveles y pensá en ejemplos de tu vida para cada uno.",
      "En tu pirámide, puntuá de 0 a 10 cómo está cada necesidad hoy.",
      "Elegí un nivel para cuidar esta semana y escribí un paso concreto.",
      "Volvé a completarla en un mes y compará.",
    ],
  },
  {
    slug: "partes-de-la-neurona",
    title: "Partes de la neurona",
    description:
      "Dibujo de una neurona con sus partes explicadas, qué tiene que ver con lo que sentimos y una versión para completar. Ideal para psicoeducación con adolescentes. PDF gratis.",
    topic: "Psicoeducación",
    audience: "Adolescentes y adultos",
    pages: 2,
    about: [
      "Entender cómo se comunican las neuronas ayuda a explicar por qué los hábitos se refuerzan con la práctica y por qué el cambio lleva tiempo: el cerebro aprende repitiendo.",
      "La primera hoja muestra la neurona con sus partes y una explicación breve de cada una. La segunda trae el mismo dibujo para completar, con un banco de palabras.",
    ],
    howTo: [
      "Recorran juntos el dibujo de la primera hoja.",
      "Conversen la parte de «¿Y esto qué tiene que ver con lo que siento?».",
      "En la segunda hoja, completá los nombres sin mirar y después corregí.",
      "Usalo para hablar de cómo se arma un hábito nuevo.",
    ],
  },
  {
    slug: "sopa-de-letras-emociones",
    title: "Sopa de letras de emociones",
    description:
      "Tres sopas de letras con nombres de emociones, de fácil a difícil, con las soluciones. Para arrancar una sesión o conversar sobre emociones jugando. PDF gratis.",
    topic: "Juegos",
    audience: "Niñas, niños y adolescentes",
    pages: 4,
    about: [
      "Buscar palabras es una forma tranquila de empezar a hablar de emociones: cada palabra encontrada puede abrir una pregunta («¿cuándo sentiste esto?»).",
      "Hay tres niveles: el primero solo tiene palabras en horizontal y vertical, el segundo suma diagonales y el tercero también palabras al revés. La última hoja tiene las soluciones.",
    ],
    howTo: [
      "Elegí el nivel según la edad y las ganas.",
      "Cada vez que encuentre una palabra, pedile un ejemplo de cuándo la sintió.",
      "Marquen con un color las emociones agradables y con otro las desagradables.",
      "Las soluciones están en la última hoja: imprimila aparte.",
    ],
  },
  {
    slug: "bingo-de-emociones",
    title: "Bingo de emociones",
    description:
      "30 cartones distintos y fichas para recortar con una pregunta para conversar en cada emoción. Versión para chicos y para adolescentes y adultos. PDF gratis.",
    topic: "Juegos",
    audience: "Grupos, aulas y familias",
    pages: 0,
    variants: [
      { key: "infancias", label: "Infancias (6 a 11 años)", pages: 18 },
      { key: "adolescentes-y-adultos", label: "Adolescentes y adultos", pages: 19 },
    ],
    about: [
      "Un bingo donde en lugar de números se cantan emociones. Cada vez que sale una ficha, se lee su pregunta y quien quiera cuenta un momento en que la sintió: el juego sirve de excusa para hablar.",
      "Cada PDF trae 30 cartones distintos (dos por hoja) y las fichas para recortar. Imprimí solo las hojas de cartones que necesites. La versión para chicos usa cartones de 4×4 y palabras más simples; la de adolescentes y adultos, cartones de 5×5 con casillero libre.",
    ],
    howTo: [
      "Imprimí un cartón por persona y una copia de las fichas para recortar.",
      "Mezclá las fichas en una bolsa y sacá de a una (o usá el botón «Sacar ficha» de esta página).",
      "Leé la emoción y su pregunta; quien quiera, responde. Nadie está obligado a contar.",
      "Gana quien complete una línea o el cartón, según lo que acuerden al empezar.",
    ],
  },
  {
    slug: "termometro-del-craving",
    title: "Termómetro del craving",
    description:
      "Termómetro de 0 a 10 para medir las ganas de consumir, qué hacer en cada zona, un registro semanal y un plan propio con la Línea 141. 3 hojas, PDF gratis.",
    topic: "Consumos",
    audience: "Adolescentes y adultos",
    pages: 3,
    about: [
      "Las ganas de consumir suben, llegan a un pico y bajan. Ponerles un número ayuda a verlas venir y a usar una estrategia antes de que sea tarde.",
      "La primera hoja explica las tres zonas del termómetro y qué hacer en cada una. La segunda es un registro para detectar disparadores. La tercera es un plan personal para tener a mano, con la Línea 141 de SEDRONAR.",
    ],
    howTo: [
      "Leé juntos las zonas y acuerden qué significa cada número para la persona.",
      "Durante la semana, anotá cada vez que aparezcan las ganas, aunque no haya consumo.",
      "En sesión, busquen patrones: horarios, lugares, personas o emociones que se repiten.",
      "Completen el plan en zona verde y dejalo a mano.",
    ],
  },
  {
    slug: "mitos-y-realidades-de-la-terapia",
    title: "Mitos y realidades de la terapia",
    description:
      "Diez ideas comunes sobre ir al psicólogo y lo que pasa en realidad, qué esperar de la primera sesión y preguntas para hacerle a tu terapeuta. PDF gratis.",
    topic: "Psicoeducación",
    audience: "Público general",
    pages: 2,
    about: [
      "Muchas personas postergan la consulta por prejuicios: que es para locos, que dura toda la vida, que te van a medicar. Esta hoja los desarma con información clara.",
      "Sirve para la sala de espera, para compartir en redes o para darle a alguien que duda en empezar. La segunda hoja cuenta qué pasa en la primera sesión y trae preguntas para hacer.",
    ],
    howTo: [
      "Leé los mitos y marcá con cuáles te identificaste.",
      "Anotá tus dudas en el espacio de la segunda hoja.",
      "Llevala a la primera consulta, o compartila con alguien que está pensando en empezar.",
    ],
  },
];

export const printableBySlug = (slug: string) => PRINTABLES.find((p) => p.slug === slug);
export const printablePdf = (slug: string, variant?: string) =>
  `/descargas/${slug}${variant ? `-${variant}` : ""}.pdf`;
export const printablePreview = (slug: string) => `/descargas/${slug}.jpg`;

/** Los PDF para bajar: uno solo o uno por versión. */
export const printableDownloads = (p: Printable) =>
  p.variants
    ? p.variants.map((v) => ({ href: printablePdf(p.slug, v.key), label: v.label, pages: v.pages }))
    : [{ href: printablePdf(p.slug), label: null, pages: p.pages }];

export const pagesLabel = (n: number) => (n === 1 ? "1 hoja" : `${n} hojas`);
