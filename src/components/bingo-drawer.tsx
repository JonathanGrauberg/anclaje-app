"use client";

import { RotateCcw, Shuffle } from "lucide-react";
import { useState } from "react";
import { BINGO_VARIANTS, shuffle, type BingoChip } from "@/lib/bingo";
import { cn } from "@/lib/utils";

/** «Sacar ficha» en pantalla: canta las emociones sin repetir, con su pregunta. */
export function BingoDrawer() {
  const [variant, setVariant] = useState(BINGO_VARIANTS[0]!.key);
  const [bag, setBag] = useState<BingoChip[] | null>(null);
  const [drawn, setDrawn] = useState<BingoChip[]>([]);
  const v = BINGO_VARIANTS.find((x) => x.key === variant)!;
  const current = drawn.at(-1);
  const left = (bag ?? v.chips).length;

  const reset = (key = variant) => {
    setVariant(key);
    setBag(null);
    setDrawn([]);
  };
  const draw = () => {
    const pool = bag ?? shuffle(v.chips);
    if (!pool.length) return;
    const [next, ...rest] = pool;
    setBag(rest);
    setDrawn((d) => [...d, next!]);
  };

  return (
    <section
      aria-labelledby="drawer-title"
      className="from-primary-soft to-sun-soft/60 flex flex-col gap-4 rounded-3xl border bg-gradient-to-br p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="drawer-title" className="text-lg font-semibold">
          Jugar en pantalla
        </h2>
        <div
          role="radiogroup"
          aria-label="Versión"
          className="bg-card flex rounded-full border p-1"
        >
          {BINGO_VARIANTS.map((x) => (
            <button
              key={x.key}
              type="button"
              role="radio"
              aria-checked={x.key === variant}
              onClick={() => reset(x.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold",
                x.key === variant ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {x.key === "infancias" ? "Infancias" : "Adolescentes y adultos"}
            </button>
          ))}
        </div>
      </div>

      <div
        aria-live="polite"
        className="bg-card flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border p-6 text-center"
      >
        {current ? (
          <>
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Ficha {drawn.length} de {v.chips.length}
            </p>
            <p className="text-3xl font-bold tracking-tight">{current.word}</p>
            <p className="text-muted-foreground max-w-sm">{current.question}</p>
          </>
        ) : (
          <p className="text-muted-foreground">
            Tocá «Sacar ficha» para cantar la primera emoción.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={draw}
          disabled={left === 0}
          className="bg-primary text-primary-foreground inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold shadow-sm hover:brightness-110 disabled:opacity-50"
        >
          <Shuffle className="size-5" aria-hidden />
          {left === 0 ? "Ya salieron todas" : "Sacar ficha"}
        </button>
        {drawn.length > 0 && (
          <button
            type="button"
            onClick={() => reset()}
            className="bg-card hover:bg-muted inline-flex h-12 items-center gap-2 rounded-full border px-5 font-medium"
          >
            <RotateCcw className="size-4" aria-hidden />
            Empezar de nuevo
          </button>
        )}
      </div>

      {drawn.length > 1 && (
        <div>
          <p className="text-muted-foreground mb-2 text-xs font-semibold">Ya salieron</p>
          <ul className="flex flex-wrap gap-1.5">
            {drawn.slice(0, -1).map((c) => (
              <li key={c.word} className="bg-card rounded-full border px-2.5 py-1 text-xs">
                {c.word}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
