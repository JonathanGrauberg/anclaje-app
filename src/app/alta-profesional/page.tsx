import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { prisma } from "@/lib/db";
import { homeForRole, requireUser } from "@/lib/session";
import { safeNext } from "@/lib/utils";
import { WelcomeChoice } from "./welcome-choice";

export const metadata: Metadata = { title: "Bienvenida" };

/**
 * Primera vez con Google: elige si es paciente (entra a la app) o profesional (carga su matrícula
 * antes de entrar al panel).
 */
export default async function ProfessionalSignupPage({
  searchParams,
}: PageProps<"/alta-profesional">) {
  const next = safeNext((await searchParams).next);
  const user = await requireUser();
  if (user.role !== "PROFESSIONAL") redirect(homeForRole(user.role));
  const profile = await prisma.professionalProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  if (profile) redirect(next ?? "/pro");

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-10">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Logo className="mx-auto size-14" />
        <WelcomeChoice defaultName={user.name} email={user.email} next={next} />
      </div>
    </main>
  );
}
