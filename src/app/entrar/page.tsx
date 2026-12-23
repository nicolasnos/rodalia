import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/login-form";
import { getCurrentSeller } from "@/lib/auth";

export const instant = false;

export default async function LoginPage() {
  if (await getCurrentSeller()) {
    redirect("/cuenta");
  }

  return (
    <AuthShell
      title="Entra a RODALIA"
      description="Administra tus publicaciones y tus ventas confirmadas."
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <Link href="/registro" className="text-primario font-semibold">
            Regístrate
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
