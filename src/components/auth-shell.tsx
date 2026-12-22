import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
      <section className="rounded-tarjeta bg-tarjeta w-full max-w-lg p-6 shadow-[0_8px_24px_rgba(11,31,58,0.08)] sm:p-8">
        <Link
          href="/"
          className="font-display text-subtitulo text-primario font-bold"
        >
          RODALIA
        </Link>
        <div className="mt-6">
          <h1 className="font-display text-display text-confianza font-bold">
            {title}
          </h1>
          <p className="text-cuerpo text-secundario mt-2">{description}</p>
        </div>
        <div className="mt-8">{children}</div>
        <div className="border-linea text-nota text-secundario mt-6 border-t pt-6 text-center">
          {footer}
        </div>
      </section>
    </main>
  );
}

export const authInputClassName =
  "h-12 w-full rounded-control border border-linea bg-white px-4 text-cuerpo text-confianza outline-none transition focus:border-primario focus:ring-2 focus:ring-primario/20";
