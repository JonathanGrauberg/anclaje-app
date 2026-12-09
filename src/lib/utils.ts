import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Normaliza para búsquedas: minúsculas y sin acentos ("Ansioso" ≈ "ansio"). */
export function normalize(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Link para escribir por WhatsApp ("+54 343 506 0204" → https://wa.me/543435060204). */
export function whatsappHref(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}

/** Ruta interna segura para redirigir después de ingresar ("/vincular/..."). Evita open redirects. */
export function safeNext(value: string | string[] | undefined) {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.includes("\\")) return null;
  return v;
}

/**
 * Pista de un email sin mostrarlo entero: "juanperez@gmail.com" → "j*******z@gmail.com".
 * Se usa para que alguien reconozca su propia cuenta sin exponer la dirección completa.
 */
export function maskEmail(email: string) {
  const at = email.lastIndexOf("@");
  if (at < 1) return "***";
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (local.length <= 2) return `${local[0]}*@${domain}`;
  return `${local[0]}${"*".repeat(local.length - 2)}${local[local.length - 1]}@${domain}`;
}
