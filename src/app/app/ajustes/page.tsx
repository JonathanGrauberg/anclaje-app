import type { Metadata } from "next";
import Link from "next/link";
import { AppointmentEmailToggle } from "@/components/appointment-email-toggle";
import { ChangePasswordForm } from "@/components/change-password-form";
import { GoogleConnect } from "@/components/google-connect";
import { NotificationPrefs, type NotificationPrefItem } from "@/components/notification-prefs";
import { ProfileForm } from "@/components/profile-form";
import { PageHeader } from "@/components/ui/misc";
import { googleEnabled } from "@/lib/auth";
import { NOTIFICATIONS_ENABLED } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { decryptOptional } from "@/lib/crypto";
import { prisma } from "@/lib/db";
import { cleanEnv } from "@/lib/push";
import { NOTIFY_DEFAULTS } from "@/lib/push-messages";
import { patientName } from "@/lib/patients";
import { requirePatient } from "@/lib/session";
import { DataSection } from "./data-section";
import { RemindersForm } from "./reminders-form";
import { CodeEntry, SharingDefaultsForm, UnlinkButton } from "./settings-forms";

export const metadata: Metadata = { title: "Ajustes" };

const PATIENT_NOTIFICATIONS: NotificationPrefItem[] = [
  {
    kind: "appointmentDayBefore",
    label: "Turno de mañana",
    hint: "El día anterior, a la mañana.",
  },
  {
    kind: "appointmentSoon",
    label: "Turno en un rato",
    hint: "Unas 2 horas antes.",
  },
  {
    kind: "appointmentChanges",
    label: "Cambios en tus turnos",
    hint: "Si te dan un turno nuevo, lo cambian o lo cancelan.",
  },
  {
    kind: "feedback",
    label: "Devoluciones",
    hint: "Cuando tu psicóloga o psicólogo te deja una devolución.",
  },
  {
    kind: "assignments",
    label: "Tareas, material y cuestionarios",
    hint: "Cuando te comparten algo nuevo.",
  },
];

export default async function SettingsPage({ searchParams }: PageProps<"/app/ajustes">) {
  const { user, patient, isDemoView } = await requirePatient();
  if (isDemoView) {
    // En "Ver como paciente" no mostramos ajustes de cuenta: son de la cuenta real de cada paciente.
    return (
      <div className="flex flex-col gap-8">
        <PageHeader title="Ajustes" back={{ href: "/app", label: "Inicio" }} tone="night" />
        <p className="bg-card rounded-3xl p-5 text-sm leading-relaxed">
          Acá cada paciente elige qué se comparte por defecto con vos, los recordatorios, su
          teléfono y los datos de su cuenta. En la paciente de ejemplo esta pantalla no está
          disponible.
        </p>
      </div>
    );
  }
  const sp = await searchParams;
  const justLinked = sp.vinculado === "1";
  const googleStatus = typeof sp.google === "string" ? sp.google : undefined;
  const googleConnected =
    (await prisma.account.count({ where: { userId: user.id, providerId: "google" } })) > 0;
  const shared = { patientId: patient.id, visibility: "SHARED" as const };

  const [links, sharedCounts, reminder, prefs, account] = await Promise.all([
    prisma.careLink.findMany({
      where: { patientId: patient.id, status: "ACTIVE" },
      orderBy: { createdAt: "asc" },
      include: { professional: { select: { displayName: true } } },
    }),
    justLinked
      ? Promise.all([
          prisma.emotionEntry.count({ where: shared }),
          prisma.journalEntry.count({ where: { ...shared, isDraft: false } }),
          prisma.cbtRecord.count({ where: { ...shared, status: "COMPLETE" } }),
        ])
      : null,
    prisma.reminderSettings.findUnique({ where: { userId: user.id } }),
    prisma.notificationPrefs.findUnique({ where: { userId: user.id } }),
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { phoneEnc: true } }),
  ]);
  const defaults = patient.sharingDefaults ?? {
    journal: "PRIVATE",
    emotions: "SHARED",
    cbt: "SHARED",
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Ajustes" back={{ href: "/app", label: "Inicio" }} />

      {justLinked && sharedCounts && (
        <div role="status" className="bg-primary-soft text-primary rounded-2xl p-4">
          <p className="font-medium">¡Listo, ya estás vinculado!</p>
          <p className="mt-1 text-sm">
            Desde ahora ve lo que tenías marcado como compartido: {sharedCounts[0]} de la rueda,{" "}
            {sharedCounts[1]} del diario y {sharedCounts[2]} autorregistros. Si querés revisarlo,
            entrá a{" "}
            <Link href="/app/rueda/historial" className="underline">
              lo que registré
            </Link>
            ,{" "}
            <Link href="/app/diario" className="underline">
              tu diario
            </Link>{" "}
            o{" "}
            <Link href="/app/autorregistro" className="underline">
              tus autorregistros
            </Link>
            .
          </p>
        </div>
      )}

      <section aria-labelledby="pro-title" className="flex flex-col gap-3">
        <h2 id="pro-title" className="text-lg font-semibold">
          Mi psicóloga
        </h2>
        {links.length === 0 ? (
          <p className="text-muted-foreground">
            Todavía no te vinculaste con nadie. Si tu psicóloga te pasó un código, ponelo acá.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {links.map((l) => (
              <li
                key={l.id}
                className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4"
              >
                <div>
                  <p className="font-medium">{l.professional.displayName}</p>
                  <p className="text-muted-foreground text-sm">
                    Vinculados desde el {formatDate(l.createdAt)} · consentimiento aceptado el{" "}
                    {formatDate(l.consentAcceptedAt ?? l.createdAt)}
                  </p>
                </div>
                <UnlinkButton linkId={l.id} name={l.professional.displayName} />
              </li>
            ))}
          </ul>
        )}
        <CodeEntry />
      </section>

      <section aria-labelledby="share-title" className="flex flex-col gap-3">
        <div>
          <h2 id="share-title" className="text-lg font-semibold">
            Qué se comparte por defecto
          </h2>
          <p className="text-muted-foreground text-sm">
            Es solo el punto de partida: en cada registro podés cambiarlo.
          </p>
        </div>
        <SharingDefaultsForm
          initial={{ journal: defaults.journal, emotions: defaults.emotions, cbt: defaults.cbt }}
        />
      </section>

      <section aria-labelledby="appt-title" className="flex flex-col gap-3">
        <div>
          <h2 id="appt-title" className="text-lg font-semibold">
            Recordatorio de turnos
          </h2>
          <p className="text-muted-foreground text-sm">
            El día anterior te llega un mail a <strong>{user.email}</strong> con la hora y el lugar
            de tu turno.
          </p>
        </div>
        <AppointmentEmailToggle
          side="patient"
          initial={patient.appointmentEmails}
          label="Recibir el recordatorio por mail"
        />
      </section>

      {NOTIFICATIONS_ENABLED && (
        <section aria-labelledby="rem-title" className="flex flex-col gap-3">
          <div>
            <h2 id="rem-title" className="text-lg font-semibold">
              Avisos
            </h2>
            <p className="text-muted-foreground text-sm">
              Si te sirve un recordatorio para registrar cómo estás. Sin rachas ni reproches.
            </p>
          </div>
          <RemindersForm
            vapidKey={cleanEnv(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) ?? null}
            initial={{
              enabled: reminder?.enabled ?? false,
              time: reminder?.time ?? "20:00",
              days: reminder?.days ?? [0, 1, 2, 3, 4, 5, 6],
            }}
          />
          <div className="bg-card flex flex-col gap-3 rounded-2xl border p-4">
            <p className="text-muted-foreground text-sm">
              Otros avisos, en los dispositivos donde los activaste. Nunca muestran lo que
              escribiste ni nombres: solo qué hay de nuevo.
            </p>
            <NotificationPrefs
              items={PATIENT_NOTIFICATIONS}
              initial={{ ...NOTIFY_DEFAULTS, ...prefs }}
            />
          </div>
        </section>
      )}

      <section aria-labelledby="profile-title" className="flex flex-col gap-3">
        <h2 id="profile-title" className="text-lg font-semibold">
          Datos personales
        </h2>
        <ProfileForm
          side="patient"
          email={user.email}
          phone={decryptOptional(account.phoneEnc)}
          name={patientName({ ...patient, user })}
        />
      </section>

      {googleEnabled && (
        <section
          id="google"
          aria-labelledby="google-title"
          className="flex scroll-mt-20 flex-col gap-3"
        >
          <h2 id="google-title" className="text-lg font-semibold">
            Entrar con Google
          </h2>
          <GoogleConnect
            connected={googleConnected}
            returnTo="/app/ajustes"
            status={googleStatus}
          />
        </section>
      )}

      <section
        id="contrasena"
        aria-labelledby="pw-title"
        className="flex scroll-mt-20 flex-col gap-3"
      >
        <h2 id="pw-title" className="text-lg font-semibold">
          Contraseña
        </h2>
        <ChangePasswordForm />
      </section>

      <section aria-labelledby="data-title" className="flex flex-col gap-3">
        <h2 id="data-title" className="text-lg font-semibold">
          Mis datos
        </h2>
        <DataSection />
      </section>
    </div>
  );
}
