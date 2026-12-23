import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { logoutSeller } from "@/app/actions/auth";
import { AppNav } from "@/components/app-nav";
import { getCurrentSeller } from "@/lib/auth";

export const instant = false;

export default async function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentSeller();

  if (!user?.seller) {
    redirect("/entrar");
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-5xl flex-1 flex-col px-4 pb-24 pt-6 sm:px-8 sm:pb-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/cuenta"
          className="font-display text-subtitulo text-primario font-bold"
        >
          RODALIA
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <AppNav />
          </div>
          <form action={logoutSeller}>
            <button
              type="submit"
              className="rounded-control border-linea text-confianza hover:border-primario h-12 border px-5 font-semibold"
            >
              Salir
            </button>
          </form>
        </div>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>

      <div className="sm:hidden">
        <AppNav />
      </div>
    </div>
  );
}
