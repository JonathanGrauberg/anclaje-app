import { describe, expect, it } from "vitest";
import { BINGO_FREE, BINGO_VARIANTS, bingoCards } from "./bingo";

describe("bingoCards", () => {
  it.each(BINGO_VARIANTS)("arma 30 cartones distintos ($key)", (v) => {
    const cards = bingoCards(v, 30, 7);
    expect(cards).toHaveLength(30);
    const keys = new Set(cards.map((c) => c.flat().sort().join("|")));
    expect(keys.size).toBe(30);
    for (const c of cards) {
      expect(c).toHaveLength(v.side);
      const words = c.flat();
      expect(new Set(words).size).toBe(words.length); // sin repetidas en un cartón
      if (v.side === 5) expect(c[2]![2]).toBe(BINGO_FREE);
      for (const w of words)
        if (w !== BINGO_FREE) expect(v.chips.some((x) => x.word === w)).toBe(true);
    }
  });

  it("es determinístico con la misma semilla", () => {
    const v = BINGO_VARIANTS[0]!;
    expect(bingoCards(v, 3, 42)).toEqual(bingoCards(v, 3, 42));
  });

  it("no repite palabras en las fichas", () => {
    for (const v of BINGO_VARIANTS) {
      const words = v.chips.map((c) => c.word);
      expect(new Set(words).size).toBe(words.length);
    }
  });
});
