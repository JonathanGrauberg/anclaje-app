"use client";

import { FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Miniatura de la primera hoja de un PDF adjunto, dibujada en el navegador con pdf.js recién
// cuando la tarjeta entra en pantalla (así el feed no baja todos los PDF de golpe).

type PdfJs = typeof import("pdfjs-dist");
let pdfjs: Promise<PdfJs> | null = null;
function loadPdfJs() {
  pdfjs ??= import("pdfjs-dist").then((m) => {
    m.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
    return m;
  });
  return pdfjs;
}

const fileSize = (n: number) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1024 / 1024).toFixed(1)} MB`;

export function PdfPreview({
  src,
  fileName,
  sizeBytes,
  className,
  tall = false,
}: {
  src: string;
  fileName: string;
  sizeBytes: number;
  className?: string;
  /** En el hilo se muestra más alta (en el feed, recortada como en las redes). */
  tall?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "ready" | "error">("idle");
  const [pages, setPages] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let cancelled = false;
    let destroy: (() => void) | undefined;
    const draw = async () => {
      try {
        const lib = await loadPdfJs();
        const task = lib.getDocument({ url: src, enableXfa: false });
        destroy = () => void task.destroy();
        const doc = await task.promise;
        if (cancelled) return;
        setPages(doc.numPages);
        const page = await doc.getPage(1);
        const c = canvas.current;
        if (!c || cancelled) return;
        const width = el.clientWidth || 480;
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({
          scale: (width / base.width) * Math.min(2, window.devicePixelRatio || 1),
        });
        c.width = Math.floor(viewport.width);
        c.height = Math.floor(viewport.height);
        await page.render({ canvas: c, viewport }).promise;
        if (!cancelled) setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void draw();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      destroy?.();
    };
  }, [src]);

  return (
    <figure
      className={cn("bg-card overflow-hidden rounded-2xl border", className)}
      aria-label={`PDF adjunto: ${fileName}`}
    >
      <div
        ref={box}
        className={cn(
          "bg-muted/60 relative overflow-hidden border-b",
          tall ? "max-h-[32rem]" : "aspect-[16/10]",
        )}
      >
        <canvas
          ref={canvas}
          aria-hidden
          className={cn(
            "block w-full bg-white transition-opacity duration-300",
            state === "ready" ? "opacity-100" : "opacity-0",
          )}
        />
        {state !== "ready" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <FileText
              className={cn(
                "text-muted-foreground size-10",
                state === "idle" && "motion-safe:animate-pulse",
              )}
              aria-hidden
            />
          </div>
        )}
        {!tall && (
          <div className="from-card/0 to-card/70 pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b" />
        )}
      </div>
      <figcaption className="flex items-center gap-3 px-3 py-2.5 text-sm">
        <span className="bg-danger-soft text-danger rounded-md px-1.5 py-0.5 text-[11px] font-bold">
          PDF
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{fileName}</span>
        <span className="text-muted-foreground shrink-0 text-xs">
          {pages ? `${pages} ${pages === 1 ? "página" : "páginas"} · ` : ""}
          {fileSize(sizeBytes)}
        </span>
      </figcaption>
    </figure>
  );
}
