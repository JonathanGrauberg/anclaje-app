"use client";

import { Stethoscope, HeartHandshake } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FieldError } from "@/components/ui/input";
import {
  becomePatientAfterGoogle,
  discardEmptyGoogleAccount,
} from "@/lib/actions/professional-signup";
import { signOut } from "@/lib/auth-client";
import { ProfessionalSignupForm } from "./signup-form";

/**
 * Primera vez con Google: ¿paciente o profesional? Paciente entra directo a la app; profesional
 * carga su matrícula.
 */
export function WelcomeChoice({
  defaultName,
  email,
  next,
}: {
  defaultName: string;
  email: string;
  next: string | null;
}) {
  const router = useRouter();
  const [choice, setChoice] = useState<"pro" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (choice === "pro") {
    return (
      <>
        <Heading
          title="Completá tu alta profesional"
          text="Cargá tu matrícula: la revisamos y, mientras tanto, ya podés empezar a usar la app."
        />
        <ProfessionalSignupForm
          defaultName={defaultName}
          email={email}
          next={next}
          onBack={() => setChoice(null)}
        />
      </>
    );
  }

  const option =
    "bg-card hover:border-primary focus-visible:ring-ring flex items-start gap-4 rounded-2xl border p-5 text-left transition focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60";

  return (
    <>
      <Heading
        title="¡Te damos la bienvenida!"
        text={`Entraste con ${email}. Contanos cómo vas a usar Anclaje.`}
      />
      <div className="flex flex-col gap-3">
        <button
          type="button"
          className={option}
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const res = await becomePatientAfterGoogle(next);
              if (!res.ok) return setError(res.error);
              router.replace(res.data);
              router.refresh();
            })
          }
        >
          <HeartHandshake className="text-primary mt-0.5 size-6 shrink-0" aria-hidden />
          <span>
            <span className="block font-semibold">Soy paciente</span>
            <span className="text-muted-foreground text-sm">
              Para registrar cómo me siento y compartirlo con mi psicóloga o psicólogo.
            </span>
          </span>
        </button>
        <button
          type="button"
          className={option}
          disabled={pending}
          onClick={() => setChoice("pro")}
        >
          <Stethoscope className="text-primary mt-0.5 size-6 shrink-0" aria-hidden />
          <span>
            <span className="block font-semibold">Soy psicóloga o psicólogo</span>
            <span className="text-muted-foreground text-sm">
              Para acompañar a mis pacientes y organizar mi consultorio. Te pedimos la matrícula.
            </span>
          </span>
        </button>
        <FieldError>{error}</FieldError>
        <button
          type="button"
          className="text-muted-foreground mt-2 text-sm underline underline-offset-2"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await discardEmptyGoogleAccount();
              await signOut();
              router.replace("/ingresar");
            })
          }
        >
          Me equivoqué de cuenta de Google
        </button>
      </div>
    </>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
    </div>
  );
}
