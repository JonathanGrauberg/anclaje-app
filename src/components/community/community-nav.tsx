"use client";

import {
  BookOpen,
  Home,
  LayoutDashboard,
  LogIn,
  PenLine,
  ScrollText,
  Search,
  Video,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// Navegación de la Comunidad: barra lateral en PC y barra de abajo en el celular (como las apps).

type Props = { panel: string | null; canPost: boolean };

const isActive = (pathname: string, href: string) =>
  href === "/comunidad" ? pathname === "/comunidad" : pathname.startsWith(href);

export function SidebarNav({ panel, canPost }: Props) {
  const pathname = usePathname();
  const items = [
    { href: "/comunidad", label: "Inicio", icon: Home },
    { href: "/recursos", label: "Recursos", icon: BookOpen },
    { href: "/profesionales", label: "Terapia online", icon: Video },
    { href: "/comunidad/reglas", label: "Reglas", icon: ScrollText },
    ...(panel ? [{ href: panel, label: "Mi panel", icon: LayoutDashboard }] : []),
  ];
  return (
    <nav aria-label="Comunidad" className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "hover:bg-muted flex items-center gap-3 rounded-full px-4 py-2.5 text-[15px]",
              active ? "font-semibold" : "text-foreground/80",
            )}
          >
            <Icon className="size-5" aria-hidden strokeWidth={active ? 2.4 : 2} />
            {label}
          </Link>
        );
      })}
      {canPost && (
        <Link
          href="/comunidad/nueva"
          className="bg-primary text-primary-foreground mt-3 inline-flex h-12 items-center justify-center gap-2 rounded-full text-[15px] font-semibold shadow-sm hover:brightness-110"
        >
          <PenLine className="size-4" aria-hidden />
          Publicar
        </Link>
      )}
    </nav>
  );
}

export function BottomNav({ panel, canPost }: Props) {
  const pathname = usePathname();
  const item = (href: string, label: string, Icon: typeof Home, active: boolean) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px]",
        active ? "text-primary font-semibold" : "text-muted-foreground",
      )}
    >
      <Icon className="size-[22px]" aria-hidden strokeWidth={active ? 2.4 : 2} />
      {label}
    </Link>
  );
  return (
    <nav
      aria-label="Comunidad"
      className="bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto flex max-w-lg items-stretch">
        {item("/comunidad", "Inicio", Home, pathname === "/comunidad")}
        {item("/comunidad?buscar=1", "Buscar", Search, false)}
        {canPost && (
          <div className="flex flex-1 items-center justify-center">
            <Link
              href="/comunidad/nueva"
              aria-label="Publicar"
              aria-current={pathname === "/comunidad/nueva" ? "page" : undefined}
              className="bg-primary text-primary-foreground -mt-5 inline-flex size-14 items-center justify-center rounded-full shadow-lg ring-4 ring-[var(--background)]"
            >
              <PenLine className="size-6" aria-hidden />
            </Link>
          </div>
        )}
        {item("/recursos", "Recursos", BookOpen, pathname.startsWith("/recursos"))}
        {panel
          ? item(panel, "Mi panel", LayoutDashboard, false)
          : item("/ingresar?next=/comunidad", "Ingresar", LogIn, false)}
      </div>
    </nav>
  );
}
