"use client";

import { HeartHandshake, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const DISMISSED = "anclaje:terapia-globo-cerrado";

/**
 * Botón flotante «Terapia online» (abajo a la derecha) con un globito tipo chat que aparece a los
 * pocos segundos. Si lo cerrás, no vuelve a aparecer en ese navegador; el botón queda siempre.
 * `aboveNav`: sube el botón en mobile cuando la página tiene barra inferior (Comunidad).
 */
export function TherapyFab({ aboveNav = false }: { aboveNav?: boolean }) {
  const [bubble, setBubble] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DISMISSED)) return;
    const t = setTimeout(() => setBubble(true), 4000);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    setBubble(false);
    localStorage.setItem(DISMISSED, "1");
  };

  return (
    <div
      className={cn(
        "fixed right-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6",
        aboveNav ? "bottom-24 lg:bottom-6" : "bottom-4",
      )}
    >
      {bubble && (
        <aside
          aria-label="Terapia online"
          className="bg-card text-card-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 relative w-72 max-w-[calc(100vw-2rem)] rounded-2xl border p-4 pr-9 shadow-xl"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar aviso"
            className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-2 right-2 rounded-full p-1.5"
          >
            <X className="size-4" aria-hidden />
          </button>
          <p className="font-semibold">¿Buscás psicóloga o psicólogo?</p>
          <p className="text-muted-foreground mt-1 text-sm leading-snug">
            Encontrá profesionales con matrícula verificada, online o presencial, y pedí un turno.
          </p>
          <Link
            href="/profesionales"
            onClick={close}
            className="text-primary mt-2 inline-block text-sm font-semibold underline-offset-4 hover:underline"
          >
            Ver profesionales →
          </Link>
          {/* Piquito del globo, apuntando al botón */}
          <span
            aria-hidden
            className="bg-card absolute right-8 -bottom-1.5 size-3 rotate-45 border-r border-b"
          />
        </aside>
      )}
      <Link
        href="/profesionales"
        className="focus-visible:ring-ring relative inline-flex h-14 items-center gap-2 rounded-full bg-[#fcc107] px-5 font-semibold text-[#1e3331] shadow-lg ring-offset-2 transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:outline-none"
      >
        <HeartHandshake className="size-5" aria-hidden />
        Terapia online
        {bubble && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-[#e07a6b]"
          />
        )}
      </Link>
    </div>
  );
}
