import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "@/components/register-form";
import { getCurrentSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function RegisterPage() {
  if (await getCurrentSeller()) {
    redirect("/cuenta");
  }

  const departments = await prisma.department.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      cities: {
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      },
    },
  });

  return (
    <AuthShell
      title="Crea tu cuenta de vendedor"
      description="Publica tus carros y construye una reputación basada en ventas confirmadas."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/entrar" className="text-primario font-semibold">
            Entra aquí
          </Link>
        </>
      }
    >
      {departments.length ? (
        <RegisterForm departments={departments} />
      ) : (
        <p role="alert" className="rounded-control bg-red-50 p-4 text-red-800">
          Todavía no hay ciudades disponibles para el registro.
        </p>
      )}
    </AuthShell>
  );
}
