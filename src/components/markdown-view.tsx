import { Fragment, type ReactNode } from "react";
import { parseMarkdown, type Inline } from "@/lib/markdown";
import { cn } from "@/lib/utils";

const URL_RE = /https?:\/\/[^\s<>"]*[^\s<>"().,;:!?'¡¿]/g;

/** Convierte los http(s):// del texto en links (solo esos esquemas: nada de javascript:). */
function Linkified({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <a
        key={m.index}
        href={m[0]}
        target="_blank"
        rel="nofollow ugc noopener noreferrer"
        className="text-primary break-all underline underline-offset-2"
      >
        {m[0]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Inlines({ items, links }: { items: Inline[]; links?: boolean }) {
  return items.map((it, i) =>
    it.type === "bold" ? (
      <strong key={i}>{it.text}</strong>
    ) : it.type === "italic" ? (
      <em key={i}>{it.text}</em>
    ) : (
      <Fragment key={i}>{links ? <Linkified text={it.text} /> : it.text}</Fragment>
    ),
  );
}

/**
 * Renderiza el markdown del diario sin HTML crudo. Con `links`, los http(s):// se vuelven links
 * (para el foro de la Comunidad; nofollow/ugc porque los escribe cualquier usuaria).
 */
export function MarkdownView({
  source,
  className,
  links,
}: {
  source: string;
  className?: string;
  links?: boolean;
}) {
  const blocks = parseMarkdown(source);
  return (
    <div className={cn("flex flex-col gap-3 leading-relaxed", className)}>
      {blocks.map((b, i) => {
        if (b.type === "heading") {
          const Tag = (["h2", "h3", "h4"] as const)[b.level - 1];
          const size = ["text-2xl", "text-xl", "text-lg"][b.level - 1];
          return (
            <Tag key={i} className={cn("font-semibold tracking-tight", size)}>
              <Inlines items={b.content} links={links} />
            </Tag>
          );
        }
        if (b.type === "list") {
          const Tag = b.ordered ? "ol" : "ul";
          return (
            <Tag
              key={i}
              className={cn("flex flex-col gap-1 pl-6", b.ordered ? "list-decimal" : "list-disc")}
            >
              {b.items.map((item, j) => (
                <li key={j}>
                  <Inlines items={item} links={links} />
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={i}>
            {b.lines.map((line, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inlines items={line} links={links} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
