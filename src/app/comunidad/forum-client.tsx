"use client";

import {
  EyeOff,
  Eye,
  FileText,
  Flag,
  LogIn,
  Paperclip,
  Send,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import {
  createForumReply,
  createForumThread,
  deleteMyForumPost,
  discardForumUpload,
  moderateForumPost,
  reportForumPost,
} from "@/lib/actions/forum";
import { signIn } from "@/lib/auth-client";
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

type Upload = { id: string; fileName: string; sizeBytes: number };

const fileSize = (n: number) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1024 / 1024).toFixed(1)} MB`;

/** Adjuntar PDF (hasta 3). Se suben al elegirlos; al publicar se mandan los ids. */
function PdfAttachments({ files, onChange }: { files: Upload[]; onChange: (f: Upload[]) => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(list: FileList | null) {
    setError(null);
    const chosen = [...(list ?? [])].slice(0, 3 - files.length);
    if (!chosen.length) return;
    setBusy(true);
    const added: Upload[] = [];
    for (const f of chosen) {
      if (f.type && f.type !== "application/pdf") {
        setError("Solo se pueden adjuntar PDF.");
        continue;
      }
      if (f.size > 10 * 1024 * 1024) {
        setError(`«${f.name}» pesa más de 10 MB.`);
        continue;
      }
      const body = new FormData();
      body.append("file", f);
      const res = await fetch("/api/forum/upload", { method: "POST", body }).catch(() => null);
      const json = res ? await res.json().catch(() => null) : null;
      if (!res?.ok || !json?.id) {
        setError(json?.error ?? "No se pudo subir el PDF. Probá de nuevo.");
        continue;
      }
      added.push(json as Upload);
    }
    onChange([...files, ...added]);
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  function remove(f: Upload) {
    onChange(files.filter((x) => x.id !== f.id));
    void discardForumUpload(f.id);
  }

  return (
    <div className="flex flex-col gap-2">
      {files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((f) => (
            <li
              key={f.id}
              className="bg-muted/50 flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
            >
              <FileText className="text-primary size-4 shrink-0" aria-hidden />
              <span className="min-w-0 flex-1 truncate">{f.fileName}</span>
              <span className="text-muted-foreground text-xs">{fileSize(f.sizeBytes)}</span>
              <button
                type="button"
                onClick={() => remove(f)}
                className="hover:bg-muted rounded-full p-1"
                aria-label={`Sacar ${f.fileName}`}
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {files.length < 3 && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={input}
            id={id}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            className="sr-only"
            onChange={(e) => pick(e.target.files)}
            disabled={busy}
          />
          <label
            htmlFor={id}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium",
              "hover:bg-muted has-[:focus-visible]:ring-ring",
              busy && "pointer-events-none opacity-60",
            )}
          >
            <Paperclip className="size-4" aria-hidden />
            {busy ? "Subiendo…" : "Adjuntar PDF"}
          </label>
          <span className="text-muted-foreground text-xs">
            Hasta 3, de 10 MB cada uno. Solo material propio o de libre uso.
          </span>
        </div>
      )}
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}

/** Quién está escribiendo: profesional (publica), o alguien sin sesión (se le pide ingresar). */
export type ForumAccount = "pro" | "anon";

/**
 * Borrador en este dispositivo: si alguien escribe sin sesión y va a ingresar, al volver encuentra
 * su texto. Se borra al publicar.
 */
function useDraft<T extends object>(key: string, value: T, restore: (v: Partial<T>) => void) {
  const loaded = useRef(false);
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) restore(JSON.parse(raw) as Partial<T>);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const json = JSON.stringify(value);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      const empty = Object.values(JSON.parse(json)).every(
        (v) => !v || v === "QUESTION" || v === "PUBLIC",
      );
      if (empty) localStorage.removeItem(key);
      else localStorage.setItem(key, json);
    } catch {}
  }, [key, json]);
  return () => {
    try {
      localStorage.removeItem(key);
    } catch {}
  };
}

/** Para publicar hay que ingresar: con la cuenta de Anclaje, con Google o creando una. */
function SignInPrompt({ googleEnabled }: { googleEnabled: boolean }) {
  const path = usePathname();
  const next = encodeURIComponent(path);
  return (
    <div
      role="status"
      className="bg-primary-soft flex flex-col gap-3 rounded-2xl p-4 text-sm sm:p-5"
    >
      <p>
        <span className="font-semibold">Tu texto quedó guardado.</span> Para publicarlo, ingresá:
        cuando vuelvas, lo vas a encontrar acá tal cual.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          href={`/ingresar?next=${next}`}
          className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-full px-4 font-semibold shadow-sm hover:brightness-110"
        >
          <LogIn className="size-4" aria-hidden /> Ya tengo cuenta de Anclaje
        </Link>
        {googleEnabled && (
          <button
            type="button"
            onClick={() =>
              signIn.social({
                provider: "google",
                callbackURL: path,
                newUserCallbackURL: `/alta-profesional?next=${next}`,
                errorCallbackURL: `/ingresar?error=google&next=${next}`,
              })
            }
            className="bg-card hover:bg-muted inline-flex h-10 items-center gap-2 rounded-full border px-4 font-semibold"
          >
            Entrar con Google
          </button>
        )}
      </div>
      <p className="text-muted-foreground">
        ¿Todavía no tenés cuenta?{" "}
        <Link
          href={`/registrarse?tipo=profesional&next=${next}`}
          className="text-primary inline-flex items-center gap-1 font-medium underline"
        >
          <UserPlus className="size-3.5" aria-hidden />
          Creá tu cuenta profesional gratis
        </Link>
        . Te pedimos la matrícula una sola vez y después podés publicar (no hace falta usar el resto
        de la app).
      </p>
    </div>
  );
}

export function NewThreadForm({
  needsRules,
  account = "pro",
  googleEnabled = false,
  initialKind,
}: {
  needsRules: boolean;
  account?: ForumAccount;
  googleEnabled?: boolean;
  initialKind?: ForumKindValue;
}) {
  const uid = useId();
  const router = useRouter();
  const [kind, setKind] = useState<ForumKindValue>(initialKind ?? "QUESTION");
  const [category, setCategory] = useState("");
  const [visibility, setVisibility] = useState<"PUBLIC" | "COLLEAGUES">("PUBLIC");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<Upload[]>([]);
  const [rules, setRules] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [askSignIn, setAskSignIn] = useState(false);
  const [pending, start] = useTransition();
  const clearDraft = useDraft(
    "anclaje:foro:nueva",
    { kind, category, visibility, title, body },
    (d) => {
      if (d.kind && FORUM_KINDS.includes(d.kind)) setKind(d.kind);
      if (d.category) setCategory(d.category);
      if (d.visibility === "PUBLIC" || d.visibility === "COLLEAGUES") setVisibility(d.visibility);
      if (d.title) setTitle(d.title);
      if (d.body) setBody(d.body);
    },
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (account !== "pro") return setAskSignIn(true);
    start(async () => {
      const res = await createForumThread({
        kind,
        category: category as (typeof FORUM_CATEGORIES)[number],
        visibility,
        title,
        body,
        rules: needsRules ? rules : undefined,
        attachments: files.map((f) => f.id),
      });
      if (!res.ok) return setError(res.error);
      clearDraft();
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
        {account === "pro" ? (
          <PdfAttachments files={files} onChange={setFiles} />
        ) : (
          <p className="text-muted-foreground text-xs">Los PDF se adjuntan después de ingresar.</p>
        )}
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

      {needsRules && account === "pro" && <RulesCheck checked={rules} onChange={setRules} />}

      {error && <FieldError>{error}</FieldError>}
      {askSignIn && <SignInPrompt googleEnabled={googleEnabled} />}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending || (account === "pro" && needsRules && !rules)}>
          <Send aria-hidden /> {pending ? "Publicando…" : "Publicar"}
        </Button>
        <Link href="/comunidad" className="text-muted-foreground text-sm hover:underline">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

export function ReplyForm({
  threadId,
  needsRules,
  account = "pro",
  googleEnabled = false,
}: {
  threadId: string;
  needsRules: boolean;
  account?: ForumAccount;
  googleEnabled?: boolean;
}) {
  const uid = useId();
  const router = useRouter();
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<Upload[]>([]);
  const [rules, setRules] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [askSignIn, setAskSignIn] = useState(false);
  const [pending, start] = useTransition();
  const clearDraft = useDraft(`anclaje:foro:respuesta:${threadId}`, { body }, (d) => {
    if (d.body) setBody(d.body);
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (account !== "pro") return setAskSignIn(true);
    start(async () => {
      const res = await createForumReply({
        threadId,
        body,
        rules: needsRules ? rules : undefined,
        attachments: files.map((f) => f.id),
      });
      if (!res.ok) return setError(res.error);
      clearDraft();
      setBody("");
      setFiles([]);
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
      {account === "pro" && <PdfAttachments files={files} onChange={setFiles} />}
      {needsRules && account === "pro" && <RulesCheck checked={rules} onChange={setRules} />}
      {error && <FieldError>{error}</FieldError>}
      {askSignIn && <SignInPrompt googleEnabled={googleEnabled} />}
      <div>
        <Button
          type="submit"
          disabled={pending || !body.trim() || (account === "pro" && needsRules && !rules)}
        >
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
