import Link from "next/link";
import { notFound } from "next/navigation";

import {
  EditVehicleForm,
  type VehicleFormValues,
} from "@/components/vehicle-form";
import { getCurrentSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getVehicleDepartments } from "@/lib/vehicle-catalog";

export const instant = false;

export default async function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, user, departments] = await Promise.all([
    params,
    getCurrentSeller(),
    getVehicleDepartments(),
  ]);
  if (!user?.seller) {
    return null;
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: {
      id,
      sellerId: user.seller.id,
      status: { notIn: ["SOLD", "ARCHIVED"] },
    },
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
      ownersCount: true,
      licensePlate: true,
      plateCity: { select: { id: true, departmentId: true } },
      price: true,
      isNegotiable: true,
      acceptsTrade: true,
      externalLinks: {
        orderBy: { sortOrder: "asc" },
        select: { url: true },
      },
      photos: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, isPrimary: true },
      },
    },
  });

  if (!vehicle) {
    notFound();
  }

  const values: VehicleFormValues = {
    ...vehicle,
    price: vehicle.price.toString(),
    externalLinks: vehicle.externalLinks.map(({ url }) => url),
    photos: vehicle.photos.map((photo) => ({
      ...photo,
      url: `/media/vehicle-photos/${photo.id}`,
    })),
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
        departments={departments}
        vehicle={values}
      />
    </main>
  );
}
