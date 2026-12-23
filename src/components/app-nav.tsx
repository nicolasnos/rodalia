"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/cuenta", label: "Perfil" },
  { href: "/vehiculos", label: "Vehículos en venta" },
] as const;

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-tarjeta px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:border-t-0 sm:bg-transparent sm:p-0"
    >
      <ul className="mx-auto flex max-w-3xl gap-2 sm:justify-end">
        {items.map((item) => {
          const active = pathname === item.href;

          return (
            <li key={item.href} className="flex-1 sm:flex-none">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center justify-center rounded-control px-4 text-center text-nota font-semibold sm:text-cuerpo ${
                  active
                    ? "bg-primario text-white"
                    : "text-confianza hover:bg-white"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
