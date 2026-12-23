import Link from "next/link";
import { notFound } from "next/navigation";

import {
  EditVehicleForm,
  type VehicleFormValues,
} from "@/components/vehicle-form";
import { getCurrentSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user] = await Promise.all([params, getCurrentSeller()]);
  if (!user?.seller) {
    return null;
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: { id, sellerId: user.seller.id },
    select: {
      id: true,
      vehicleType: true,
      condition: true,
      make: true,
      model: true,
      trim: true,
      year: true,
      bodyType: true,
      description: true,
      mileageKm: true,
      fuelType: true,
      transmission: true,
      drivetrain: true,
      exteriorColor: true,
      interiorColor: true,
      doors: true,
      seats: true,
      licensePlate: true,
      price: true,
      isNegotiable: true,
      acceptsTrade: true,
      relevantLinks: true,
      _count: { select: { photos: true } },
    },
  });

  if (!vehicle) {
    notFound();
  }

  const values: VehicleFormValues = {
    ...vehicle,
    price: vehicle.price.toString(),
    photoCount: vehicle._count.photos,
  };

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
          Editar publicación
        </p>
        <h1 className="font-display text-titulo text-confianza mt-1 font-bold">
          {vehicle.make} {vehicle.model} {vehicle.year}
        </h1>
        <p className="text-cuerpo text-secundario mt-2">
          Revisa la información guardada y cambia únicamente lo que necesites.
        </p>
      </div>

      <EditVehicleForm
        hasWhatsapp={Boolean(user.seller.whatsapp)}
        vehicle={values}
      />
    </main>
  );
}
