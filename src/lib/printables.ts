// Imprimibles propios de Anclaje (/recursos). Textos y diseño originales; las técnicas son
// herramientas clínicas clásicas de uso común. Los PDF se generan con
// `npx tsx scripts/printables/build.ts` y quedan en public/descargas/.
// Licencia: CC BY-NC 4.0 (se pueden imprimir y compartir sin fines comerciales, citando Anclaje).

export type Printable = {
  slug: string;
  title: string;
  /** Para Google y la tarjeta (≈150 caracteres). */
  description: string;
  topic: "Emociones" | "Pensamientos" | "Conducta" | "Ansiedad";
  audience: string;
  pages: number;
  /** Párrafos de "Para qué sirve". */
  about: string[];
  /** Pasos de "Cómo usarlo". */
  howTo: string[];
  /** Qué parte de la app hace lo mismo en el celular (si hay). */
  inApp?: string;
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
      "Silueta para pintar dónde se siente cada emoción en el cuerpo, con referencias de colores para completar. Para chicos, adolescentes y adultos. PDF gratis.",
    topic: "Emociones",
    audience: "Todas las edades",
    pages: 1,
    about: [
      "Las emociones se sienten en el cuerpo antes de que se puedan nombrar: un nudo en la panza, calor en la cara, peso en los hombros. El mapa corporal ayuda a reconocer esas señales.",
      "Se elige un color para cada emoción y se pinta en la silueta dónde aparece. Funciona muy bien con chicas y chicos, pero también con adultos.",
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
];

export const printableBySlug = (slug: string) => PRINTABLES.find((p) => p.slug === slug);
export const printablePdf = (slug: string) => `/descargas/${slug}.pdf`;
export const printablePreview = (slug: string) => `/descargas/${slug}.jpg`;
