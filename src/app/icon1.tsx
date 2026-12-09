import { brandIcon } from "@/lib/brand-icon";

// Ícono PNG con fondo, en múltiplo de 48 px: es el que prefiere Google para mostrar junto al
// resultado de búsqueda (el icon.svg sin fondo queda para las pestañas).
export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
  return brandIcon(96);
}
