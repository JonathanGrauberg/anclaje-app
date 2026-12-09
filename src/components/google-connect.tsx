"use client";

import { Check } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

/**
 * «Conectar Google» en Ajustes: vincula la cuenta de Google a la cuenta de Anclaje con la sesión
 * ya iniciada (así es seguro aunque el mail nunca se haya verificado). La contraseña sigue andando.
 */
export function GoogleConnect({
  connected,
  returnTo,
  status,
}: {
  connected: boolean;
  /** Ajustes de donde se conecta (vuelve ahí). */
  returnTo: string;
  /** ?google= al volver de Google. */
  status?: string;
}) {
  const [error, setError] = useState<string | null>(
    status === "error" ? "No se pudo conectar Google. Probá de nuevo." : null,
  );
  const [pending, start] = useTransition();

  if (connected)
    return (
      <div className="bg-card flex flex-col gap-1 rounded-2xl border p-4 text-sm">
        <p className="flex items-center gap-2 font-medium">
          <Check className="text-primary size-4" aria-hidden /> Google está conectado
        </p>
        <p className="text-muted-foreground">
          Podés entrar con «Entrar con Google» o con tu email y contraseña, como prefieras.
        </p>
      </div>
    );

  return (
    <div className="bg-card flex flex-col gap-3 rounded-2xl border p-4 text-sm">
      <p className="text-muted-foreground">
        Conectá tu cuenta de Google para entrar con un toque, sin escribir la contraseña. Tu
        contraseña sigue andando igual. Google solo sabe que usás Anclaje: nunca ve lo que
        registrás.
      </p>
      <FieldError>{error}</FieldError>
      <Button
        type="button"
        variant="soft"
        className="self-start"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const sep = returnTo.includes("?") ? "&" : "?";
            const { error } = await authClient.linkSocial({
              provider: "google",
              callbackURL: `${returnTo}${sep}google=conectado`,
              errorCallbackURL: `${returnTo}${sep}google=error`,
            });
            if (error) setError("No se pudo conectar Google. Probá de nuevo.");
          })
        }
      >
        {pending ? "Abriendo Google…" : "Conectar Google"}
      </Button>
    </div>
  );
}
