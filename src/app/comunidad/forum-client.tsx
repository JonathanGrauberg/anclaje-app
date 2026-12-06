"use client";

import { EyeOff, Eye, Flag, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import {
  createForumReply,
  createForumThread,
  deleteMyForumPost,
  moderateForumPost,
  reportForumPost,
} from "@/lib/actions/forum";
import { cn } from "@/lib/utils";
import {
  FORUM_CATEGORIES,
  FORUM_KIND_LABEL,
  FORUM_KINDS,
  FORUM_RULES,
  type ForumKindValue,
} from "@/lib/validation/forum";

const KIND_HINT: Record<ForumKindValue, string> = {
  QUESTION: "Una duda clínica, de consultorio o de formación.",
  MATERIAL: "Pedile a colegas un artículo, una guía o un recurso.",
  SHARE: "Un artículo, un recurso propio o algo que te sirvió.",
};

/** Las reglas, para aceptar la primera vez que se publica. */
function RulesCheck({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="bg-muted/50 flex flex-col gap-3 rounded-2xl p-4 text-sm">
      <p className="font-semibold">Antes de publicar por primera vez</p>
      <ul className="flex flex-col gap-1.5">
        {FORUM_RULES.map((r) => (
          <li key={r.title}>
            <span className="font-medium">{r.title}.</span>{" "}
            <span className="text-muted-foreground">{r.text}</span>
          </li>
        ))}
      </ul>
      <label htmlFor={id} className="flex items-start gap-2 font-medium">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="accent-primary mt-0.5 size-4"
        />
        Acepto las reglas de la Comunidad.
      </label>
    </div>
  );
}

export function NewThreadForm({ needsRules }: { needsRules: boolean }) {
  const uid = useId();
  const router = useRouter();
  const [kind, setKind] = useState<ForumKindValue>("QUESTION");
  const [category, setCategory] = useState("");
  const [visibility, setVisibility] = useState<"PUBLIC" | "COLLEAGUES">("PUBLIC");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [rules, setRules] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await createForumThread({
        kind,
        category: category as (typeof FORUM_CATEGORIES)[number],
        visibility,
        title,
        body,
        rules: needsRules ? rules : undefined,
      });
      if (!res.ok) return setError(res.error);
      router.push(`/comunidad/${res.data.slug}`);
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">¿Qué querés publicar?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {FORUM_KINDS.map((k) => (
            <label
              key={k}
              className={cn(
                "flex cursor-pointer flex-col gap-1 rounded-2xl border p-3 text-sm",
                "has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-2",
                kind === k ? "border-primary bg-primary-soft" : "bg-card hover:bg-muted",
              )}
            >
              <input
                type="radio"
                name="kind"
                value={k}
                checked={kind === k}
                onChange={() => setKind(k)}
                className="sr-only"
              />
              <span className="font-semibold">{FORUM_KIND_LABEL[k]}</span>
              <span className="text-muted-foreground">{KIND_HINT[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${uid}-title`}>Título</Label>
        <Input
          id={`${uid}-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={150}
          placeholder={
            kind === "QUESTION"
              ? "Ej.: ¿Cómo trabajan la ansiedad ante exámenes con adolescentes?"
              : kind === "MATERIAL"
                ? "Ej.: Busco psicoeducación sobre duelo para niñas y niños"
                : "Ej.: Guía de registro de pensamientos que uso en consultorio"
          }
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${uid}-body`}>Contá un poco más</Label>
        <Textarea
          id={`${uid}-body`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={8}
          maxLength={10_000}
          aria-describedby={`${uid}-body-hint`}
        />
        <p id={`${uid}-body-hint`} className="text-muted-foreground text-xs">
          Podés pegar links (empiezan con https://) y usar **negrita** o listas con guiones. Nada
          que identifique a un paciente.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${uid}-cat`}>Categoría</Label>
          <select
            id={`${uid}-cat`}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border-input bg-card h-11 rounded-xl border px-3"
          >
            <option value="">Elegí una</option>
            {FORUM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">¿Quién la puede ver?</legend>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="radio"
              name="visibility"
              checked={visibility === "PUBLIC"}
              onChange={() => setVisibility("PUBLIC")}
              className="accent-primary mt-0.5 size-4"
            />
            <span>
              <span className="font-medium">Todo el mundo</span>
              <span className="text-muted-foreground block">También aparece en Google.</span>
            </span>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="radio"
              name="visibility"
              checked={visibility === "COLLEAGUES"}
              onChange={() => setVisibility("COLLEAGUES")}
              className="accent-primary mt-0.5 size-4"
            />
            <span>
              <span className="font-medium">Solo colegas</span>
              <span className="text-muted-foreground block">
                Solo profesionales con cuenta en Anclaje.
              </span>
            </span>
          </label>
        </fieldset>
      </div>

      {needsRules && <RulesCheck checked={rules} onChange={setRules} />}

      {error && <FieldError>{error}</FieldError>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending || (needsRules && !rules)}>
          <Send aria-hidden /> {pending ? "Publicando…" : "Publicar"}
        </Button>
        <Link href="/comunidad" className="text-muted-foreground text-sm hover:underline">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

export function ReplyForm({ threadId, needsRules }: { threadId: string; needsRules: boolean }) {
  const uid = useId();
  const router = useRouter();
  const [body, setBody] = useState("");
  const [rules, setRules] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const res = await createForumReply({
        threadId,
        body,
        rules: needsRules ? rules : undefined,
      });
      if (!res.ok) return setError(res.error);
      setBody("");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
      <Label htmlFor={`${uid}-reply`}>Tu respuesta</Label>
      <Textarea
        id={`${uid}-reply`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={5}
        maxLength={5_000}
        placeholder="Compartí tu experiencia, un material o una idea."
      />
      {needsRules && <RulesCheck checked={rules} onChange={setRules} />}
      {error && <FieldError>{error}</FieldError>}
      <div>
        <Button type="submit" disabled={pending || !body.trim() || (needsRules && !rules)}>
          <Send aria-hidden /> {pending ? "Enviando…" : "Responder"}
        </Button>
      </div>
    </form>
  );
}

export function ReportButton({ threadId, replyId }: { threadId?: string; replyId?: string }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [state, setState] = useState<"idle" | "done" | string>("idle");
  const [pending, start] = useTransition();

  if (state === "done")
    return <span className="text-muted-foreground text-xs">Gracias, lo vamos a revisar.</span>;
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
      >
        <Flag className="size-3.5" aria-hidden /> Reportar
      </button>
    );
  return (
    <form
      className="flex w-full flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await reportForumPost({ threadId, replyId, reason });
          setState(res.ok ? "done" : res.error);
        });
      }}
    >
      <Label htmlFor={`${uid}-reason`} className="text-xs">
        ¿Qué pasa con esta publicación?
      </Label>
      <Input
        id={`${uid}-reason`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        placeholder="Ej.: se puede reconocer al paciente"
        autoFocus
      />
      {state !== "idle" && <FieldError>{state}</FieldError>}
      <div className="flex gap-2">
        <Button
          type="submit"
          size="sm"
          variant="soft"
          disabled={pending || reason.trim().length < 3}
        >
          Enviar reporte
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

export function DeleteMineButton({ target, id }: { target: "thread" | "reply"; id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        const msg =
          target === "thread"
            ? "¿Borrar tu publicación y todas sus respuestas? No se puede deshacer."
            : "¿Borrar tu respuesta? No se puede deshacer.";
        if (!confirm(msg)) return;
        start(async () => {
          const res = await deleteMyForumPost(target, id);
          if (!res.ok) return alert(res.error);
          if (target === "thread") router.push("/comunidad");
          else router.refresh();
        });
      }}
      className="text-muted-foreground hover:text-danger inline-flex items-center gap-1 text-xs"
    >
      <Trash2 className="size-3.5" aria-hidden /> Borrar
    </button>
  );
}

/** Solo admin: bajar (o volver a mostrar) un hilo o una respuesta. */
export function ModerateButton({
  target,
  id,
  hidden,
}: {
  target: "thread" | "reply";
  id: string;
  hidden: boolean;
}) {
  const uid = useId();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (action: "hide" | "restore") =>
    start(async () => {
      setError(null);
      const res = await moderateForumPost({ target, id, action, reason: reason || undefined });
      if (!res.ok) return setError(res.error);
      setOpen(false);
      setReason("");
      router.refresh();
    });

  if (hidden)
    return (
      <button
        type="button"
        disabled={pending}
        onClick={() => run("restore")}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs font-medium"
      >
        <Eye className="size-3.5" aria-hidden /> Volver a mostrar
        {error && <span className="text-danger ml-2">{error}</span>}
      </button>
    );
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs font-medium"
      >
        <EyeOff className="size-3.5" aria-hidden /> Bajar
      </button>
    );
  return (
    <form
      className="flex w-full flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        run("hide");
      }}
    >
      <Label htmlFor={`${uid}-why`} className="text-xs">
        ¿Por qué la bajás? (opcional, queda anotado)
      </Label>
      <Input
        id={`${uid}-why`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={300}
        autoFocus
      />
      {error && <FieldError>{error}</FieldError>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" variant="danger" disabled={pending}>
          <EyeOff aria-hidden /> Bajar
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
