import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { LighthouseMark } from "@/components/logo";
import { formatAgo, formatDateTime } from "@/lib/dates";
import { FORUM_TEAM_NAME, forumAuthorName } from "@/lib/forum-access";
import type { AuthorCard } from "@/lib/forum";
import { cn } from "@/lib/utils";

export type PostAuthorData = {
  id: string;
  displayName: string;
  verifiedAt: Date | null;
  user: { role: string };
};

/** El faro en un círculo: la "foto" del equipo de .anclaje. */
export function TeamAvatar({ size = 44 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="bg-primary-soft inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size }}
    >
      <LighthouseMark className="size-[62%]" />
    </span>
  );
}

/** Foto (o iniciales, o el faro si es el equipo). */
export function AuthorAvatar({
  author,
  card,
  size = 44,
}: {
  author: PostAuthorData;
  card?: AuthorCard;
  size?: number;
}) {
  if (forumAuthorName(author) === FORUM_TEAM_NAME) return <TeamAvatar size={size} />;
  return <Avatar name={author.displayName} url={card?.photo ?? null} size={size} />;
}

/**
 * Nombre, marca de matrícula verificada (o "Equipo"), la línea de su perfil y hace cuánto.
 * `linked`: el nombre lleva al perfil público (no se usa dentro de una tarjeta que ya es un link).
 */
export function AuthorLine({
  author,
  card,
  date,
  linked = true,
  extra,
  className,
}: {
  author: PostAuthorData;
  card?: AuthorCard;
  date: Date;
  linked?: boolean;
  extra?: React.ReactNode;
  className?: string;
}) {
  const name = forumAuthorName(author);
  const team = name === FORUM_TEAM_NAME;
  const nameEl =
    linked && card ? (
      <Link
        href={`/profesionales/${card.slug}`}
        className="relative z-10 truncate font-semibold hover:underline"
      >
        {name}
      </Link>
    ) : (
      <span className="truncate font-semibold">{name}</span>
    );
  return (
    <div className={cn("min-w-0 text-sm leading-tight", className)}>
      <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
        {nameEl}
        {team ? (
          <span className="bg-primary-soft text-primary rounded-full px-2 py-0.5 text-[11px] font-semibold">
            Equipo
          </span>
        ) : (
          author.verifiedAt && (
            <BadgeCheck
              className="text-primary size-4 shrink-0"
              aria-label="Matrícula verificada"
              role="img"
            />
          )
        )}
        <span className="text-muted-foreground" aria-hidden>
          ·
        </span>
        <time
          dateTime={date.toISOString()}
          title={formatDateTime(date)}
          className="text-muted-foreground whitespace-nowrap"
        >
          {formatAgo(date)}
        </time>
        {extra}
      </p>
      {(team || card?.headline) && (
        <p className="text-muted-foreground mt-0.5 truncate text-xs">
          {team ? "Cuenta oficial de .anclaje" : card!.headline}
        </p>
      )}
    </div>
  );
}
