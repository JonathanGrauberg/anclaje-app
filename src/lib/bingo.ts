// Bingo de emociones: palabras y preguntas (textos propios) y armado de cartones.
// Lo usan el generador de PDF (scripts/printables) y el botón «Sacar ficha» de /recursos.

export type BingoChip = { word: string; question: string };
export type BingoVariant = {
  key: "infancias" | "adolescentes-y-adultos";
  label: string;
  /** Lado del cartón (4 → 4×4, 5 → 5×5 con casillero libre en el centro). */
  side: 4 | 5;
  chips: BingoChip[];
};

const KIDS: BingoChip[] = [
  { word: "Alegría", question: "¿Qué es algo que te hace reír mucho?" },
  { word: "Tristeza", question: "¿Qué te ayuda cuando estás triste?" },
  { word: "Enojo", question: "¿Qué hacés cuando te enojás?" },
  { word: "Miedo", question: "¿A qué le tenías miedo cuando eras más chico o más chica?" },
  { word: "Sorpresa", question: "¿Cuál fue la mejor sorpresa que te dieron?" },
  { word: "Asco", question: "¿Qué comida te da asco?" },
  { word: "Calma", question: "¿En qué lugar te sentís tranquilo o tranquila?" },
  { word: "Vergüenza", question: "¿Te acordás de una vez que te dio vergüenza?" },
  { word: "Orgullo", question: "¿De qué cosa tuya estás orgulloso u orgullosa?" },
  { word: "Celos", question: "¿Alguna vez sentiste celos de un hermano o de un amigo?" },
  { word: "Aburrimiento", question: "¿Qué hacés cuando te aburrís?" },
  { word: "Cariño", question: "¿Cómo le mostrás cariño a alguien que querés?" },
  { word: "Nervios", question: "¿Qué sentís en el cuerpo cuando estás nervioso o nerviosa?" },
  { word: "Frustración", question: "¿Qué hacés cuando algo no te sale?" },
  { word: "Entusiasmo", question: "¿Qué es algo que tenés muchas ganas de que llegue?" },
  { word: "Timidez", question: "¿Con quién te da timidez hablar?" },
  { word: "Confianza", question: "¿En quién confiás mucho?" },
  { word: "Culpa", question: "¿Qué hacés cuando te equivocás con alguien?" },
  { word: "Soledad", question: "¿Qué hacés cuando te sentís solo o sola?" },
  { word: "Valentía", question: "¿Cuándo fuiste valiente?" },
  { word: "Curiosidad", question: "¿Qué te gustaría aprender?" },
  { word: "Gratitud", question: "¿A quién le querés dar las gracias?" },
  { word: "Preocupación", question: "¿Qué te preocupa a veces antes de dormir?" },
  { word: "Diversión", question: "¿Cuál es tu juego favorito?" },
  { word: "Ternura", question: "¿Qué cosa o qué animal te da ternura?" },
  { word: "Paciencia", question: "¿Qué te cuesta mucho esperar?" },
  { word: "Amistad", question: "¿Qué hace que alguien sea un buen amigo o una buena amiga?" },
  { word: "Ilusión", question: "¿Qué te ilusiona de este año?" },
];

const GROWN: BingoChip[] = [
  { word: "Alegría", question: "¿Qué pequeña cosa te alegró esta semana?" },
  { word: "Tristeza", question: "¿Qué hacés, o qué te gustaría hacer, cuando estás triste?" },
  { word: "Enojo", question: "¿Qué situación te enoja más de lo que te gustaría?" },
  { word: "Miedo", question: "¿Qué miedo superaste con el tiempo?" },
  { word: "Sorpresa", question: "¿Qué te sorprendió de vos en el último año?" },
  { word: "Asco", question: "¿Qué te da asco, literal o figuradamente?" },
  { word: "Calma", question: "¿Dónde o con quién encontrás calma?" },
  { word: "Vergüenza", question: "¿Qué te daba vergüenza antes y ahora ya no?" },
  { word: "Orgullo", question: "¿De qué logro, chico o grande, te sentís orgulloso u orgullosa?" },
  { word: "Celos", question: "¿En qué situaciones aparecen los celos?" },
  { word: "Culpa", question: "¿Cómo distinguís la culpa útil de la que solo pesa?" },
  { word: "Ansiedad", question: "¿Qué señales te da el cuerpo cuando estás con ansiedad?" },
  { word: "Esperanza", question: "¿Qué te da esperanza últimamente?" },
  { word: "Gratitud", question: "¿A quién le debés un «gracias» que nunca dijiste?" },
  { word: "Frustración", question: "¿Qué hacés cuando las cosas no salen como esperabas?" },
  { word: "Nostalgia", question: "¿Qué momento de tu vida te da nostalgia?" },
  { word: "Melancolía", question: "¿Qué canción, lugar u olor te pone melancólico o melancólica?" },
  { word: "Ternura", question: "¿Qué te despierta ternura?" },
  { word: "Amor", question: "¿Cómo te gusta que te demuestren amor?" },
  { word: "Soledad", question: "¿La soledad te resulta a veces buscada y a veces difícil?" },
  { word: "Envidia", question: "¿Qué te enseñó alguna vez la envidia sobre lo que deseás?" },
  { word: "Alivio", question: "¿Cuándo sentiste un gran alivio?" },
  { word: "Entusiasmo", question: "¿Qué proyecto o plan te entusiasma?" },
  { word: "Aburrimiento", question: "¿Qué hacés con el aburrimiento?" },
  { word: "Confianza", question: "¿Cómo se gana tu confianza?" },
  { word: "Inseguridad", question: "¿En qué situaciones te sentís menos seguro o segura?" },
  { word: "Impaciencia", question: "¿Qué te impacienta?" },
  { word: "Admiración", question: "¿A quién admirás y por qué?" },
  { word: "Compasión", question: "¿Te tratás con la misma compasión que a los demás?" },
  { word: "Satisfacción", question: "¿Qué tarea te deja satisfecho o satisfecha al terminarla?" },
  { word: "Decepción", question: "¿Cómo atravesás una decepción?" },
  { word: "Ilusión", question: "¿Qué te ilusiona para lo que viene?" },
  { word: "Rencor", question: "¿Qué te ayuda a soltar un rencor?" },
  { word: "Serenidad", question: "¿Qué actividad te devuelve la serenidad?" },
  { word: "Euforia", question: "¿Cuándo fue la última vez que sentiste euforia?" },
  { word: "Angustia", question: "¿Qué te sirve cuando aparece la angustia?" },
  { word: "Plenitud", question: "¿En qué momento te sentiste en plenitud?" },
  { word: "Desconfianza", question: "¿Qué te hace desconfiar de alguien?" },
  { word: "Empatía", question: "¿Cuándo alguien se puso en tu lugar y te ayudó?" },
  { word: "Agobio", question: "¿Qué hacés cuando sentís que todo es demasiado?" },
];

export const BINGO_VARIANTS: BingoVariant[] = [
  { key: "infancias", label: "Infancias (6 a 11 años)", side: 4, chips: KIDS },
  { key: "adolescentes-y-adultos", label: "Adolescentes y adultos", side: 5, chips: GROWN },
];

export const BINGO_FREE = "LIBRE";

/** Generador determinístico (mulberry32): mismo PDF en cada build. */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mezcla Fisher-Yates (no toca el original). */
export function shuffle<T>(items: T[], rand: () => number = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Cartones distintos entre sí (ningún par tiene las mismas palabras). En 5×5 el centro es libre.
 * Devuelve cada cartón como filas de palabras.
 */
export function bingoCards(variant: BingoVariant, count: number, seed = 1) {
  const rand = seededRandom(seed);
  const cells = variant.side * variant.side - (variant.side === 5 ? 1 : 0);
  if (variant.chips.length < cells) throw new Error("Faltan palabras para el cartón");
  const seen = new Set<string>();
  const cards: string[][][] = [];
  while (cards.length < count) {
    const words = shuffle(variant.chips, rand)
      .slice(0, cells)
      .map((c) => c.word);
    const key = [...words].sort().join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    if (variant.side === 5) words.splice(12, 0, BINGO_FREE);
    cards.push(
      Array.from({ length: variant.side }, (_, r) =>
        words.slice(r * variant.side, (r + 1) * variant.side),
      ),
    );
  }
  return cards;
}
