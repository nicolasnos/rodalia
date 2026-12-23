import Link from "next/link";

import { CreateVehicleForm } from "@/components/vehicle-form";
import { getCurrentSeller } from "@/lib/auth";
import { getVehicleDepartments } from "@/lib/vehicle-catalog";

export const instant = false;

export default async function NewVehiclePage() {
  const [user, departments] = await Promise.all([
    getCurrentSeller(),
    getVehicleDepartments(),
  ]);

  if (!user?.seller) {
    return null;
  }

  return (
    <main className="flex w-full max-w-3xl flex-1 flex-col gap-6 self-center py-8">
      <div>
        <Link
          href="/vehiculos"
          className="text-nota text-primario font-semibold hover:underline"
        >
          ← Volver a vehículos
        </Link>
        <p className="text-nota text-primario mt-5 font-semibold tracking-wide uppercase">
          Nueva publicación
        </p>
        <h1 className="font-display text-titulo text-confianza mt-1 font-bold">
          Publica tu vehículo
        </h1>
        <p className="text-cuerpo text-secundario mt-2">
          La información clara ayuda a que el comprador llegue mejor preparado a
          hablar contigo.
        </p>
      </div>

      <CreateVehicleForm
        hasWhatsapp={Boolean(user.seller.whatsapp)}
        departments={departments}
      />
    </main>
  );
}
