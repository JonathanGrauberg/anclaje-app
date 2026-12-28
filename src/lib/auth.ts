import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { EMAIL_SIGNATURE } from "@/lib/emails";
import { sendAccountChangedNotice } from "@/lib/security-notice";
import { storage } from "@/lib/storage";

const isProd = process.env.NODE_ENV === "production";

/**
 * Ingreso con Google: solo si están las credenciales. Sirve para pacientes y profesionales: quien
 * ya tiene cuenta con ese mail entra a la misma cuenta; quien es nuevo elige en /alta-profesional.
 */
export const googleEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  appName: "Anclaje",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    // "¿Te olvidaste la contraseña?": link de un solo uso por email, vence en 1 hora.
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    // Aviso de seguridad por mail y al celular (por si no fue la persona).
    onPasswordReset: async ({ user }) => {
      // Cambiar la contraseña con el link del mail prueba que la cuenta es de quien recibe ese mail:
      // la marcamos verificada, así Google se le puede vincular solo (ver DECISIONES.md).
      await prisma.user
        .update({ where: { id: user.id }, data: { emailVerified: true } })
        .catch(() => {});
      await sendAccountChangedNotice(user.id, "password");
    },
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Cambiá tu contraseña de Anclaje",
        text: `Hola. Pediste cambiar tu contraseña de Anclaje. Tocá este link para elegir una nueva (vence en 1 hora):\n\n${url}\n\nSi no lo pediste, ignorá este email: tu contraseña sigue igual.\n\n${EMAIL_SIGNATURE}`,
      });
    },
  },

  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          prompt: "select_account",
        },
      }
    : undefined,

  account: {
    // Quien tiene cuenta de email (paciente o profesional) puede entrar después con Google: se
    // vincula a su cuenta, no se crea otra.
    // Al entrar con Google, Better Auth solo vincula sola una cuenta con el mail verificado
    // (requireLocalEmailVerified): si no, ?error=account_not_linked y la persona conecta Google
    // desde Ajustes, con la sesión iniciada. Ahí se permite un Gmail distinto al mail de la cuenta
    // (p. ej. se registró con Hotmail): ya probó que es su cuenta al entrar.
    accountLinking: { enabled: true, trustedProviders: ["google"], allowDifferentEmails: true },
  },

  user: {
    additionalFields: {
      // El rol nunca lo elige el usuario: el registro público siempre crea pacientes. Quien se
      // registra con Google queda como profesional sin matrícula (ver databaseHooks) hasta que elige
      // en /alta-profesional: si es paciente pasa a PATIENT, si es profesional carga la matrícula.
      role: { type: "string", required: false, defaultValue: "PATIENT", input: false },
      lastActiveAt: { type: "date", required: false, input: false },
    },
    // Borrar cuenta: solo pacientes, siempre con contraseña (lo valida la acción deleteMyAccount).
    // Todo lo del paciente se borra en cascada desde la DB; acá se borran los archivos asociados.
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        if (((user as { role?: string }).role ?? "PATIENT") !== "PATIENT") {
          throw new APIError("FORBIDDEN", {
            message: "Las cuentas profesionales se dan de baja con el equipo de Anclaje.",
          });
        }
        const files = await prisma.externalResult.findMany({
          where: { patient: { userId: user.id }, storageKey: { not: null } },
          select: { storageKey: true },
        });
        await Promise.all(
          files.map((f) =>
            storage()
              .delete(f.storageKey!)
              .catch(() => {}),
          ),
        );
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 días
    updateAge: 60 * 60 * 24,
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    // Se cuenta por IP (no por email). En desarrollo todo viene de 127.0.0.1, así que el límite
    // es mucho más alto para poder probar con varias cuentas.
    customRules: {
      "/sign-in/email": { window: 60, max: isProd ? 5 : 50 },
      "/sign-up/email": { window: 60, max: isProd ? 3 : 30 },
      "/sign-in/magic-link": { window: 60, max: isProd ? 3 : 30 },
      "/request-password-reset": { window: 60, max: isProd ? 3 : 30 },
      "/reset-password": { window: 60, max: isProd ? 5 : 50 },
    },
  },

  advanced: {
    // IP real de quien entra: Vercel la pone en x-vercel-forwarded-for (no se puede falsificar).
    // Sin esto, si x-forwarded-for trae más de una IP, Better Auth no la reconoce y todas las
    // personas comparten el mismo contador de intentos.
    ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for", "x-real-ip", "x-forwarded-for"] },
    useSecureCookies: isProd,
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: isProd },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          if (!ctx?.path?.startsWith("/callback/")) return;
          return { data: { ...user, role: "PROFESSIONAL" } };
        },
        after: async (user) => {
          const role = (user as { role?: string }).role ?? "PATIENT";
          if (role !== "PATIENT") return;
          await prisma.patientProfile.create({
            data: { userId: user.id, displayName: user.name, sharingDefaults: { create: {} } },
          });
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          const now = new Date();
          await prisma.user
            .update({
              where: { id: session.userId },
              data: { lastLoginAt: now, lastActiveAt: now },
            })
            .catch(() => {});
        },
      },
    },
  },

  hooks: {
    // Cambio de contraseña desde Ajustes (ya cierra las otras sesiones): aviso de seguridad.
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/change-password" || isAPIError(ctx.context.returned)) return;
      const userId = ctx.context.session?.user.id;
      if (userId) await sendAccountChangedNotice(userId, "password");
    }),
  },

  plugins: [
    magicLink({
      // Solo para cuentas existentes: el alta es con email + contraseña.
      disableSignUp: true,
      expiresIn: 60 * 10,
      sendMagicLink: async ({ email, url }) => {
        // Better Auth genera el link aunque el email no tenga cuenta (y después falla al
        // abrirlo). Si no hay cuenta no mandamos nada; la pantalla dice lo mismo en ambos casos.
        const exists = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
          select: { id: true },
        });
        if (!exists) return;
        await sendEmail({
          to: email,
          subject: "Tu link para entrar a Anclaje",
          text: `Hola. Tocá este link para entrar a Anclaje (vence en 10 minutos):\n\n${url}\n\nSi no lo pediste, ignorá este email.\n\n${EMAIL_SIGNATURE}`,
        });
      },
    }),
    nextCookies(), // tiene que ir último
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
