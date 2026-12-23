import Link from "next/link";

import { VehicleCard } from "@/components/vehicle-card";
import { getCurrentSeller } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

const transmissionLabels = {
  MANUAL: "Manual",
  AUTOMATIC: "Automática",
  CVT: "CVT",
  DUAL_CLUTCH: "Doble embrague",
  OTHER: "Otra caja",
} as const;

const fuelLabels = {
  GASOLINE: "Gasolina",
  DIESEL: "Diésel",
  HYBRID: "Híbrido",
  PLUG_IN_HYBRID: "Híbrido enchufable",
  ELECTRIC: "Eléctrico",
  LPG: "Gas",
  OTHER: "Otro combustible",
} as const;

const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("es-CO");
const statusLabels = {
  DRAFT: "borrador",
  PUBLISHED: "disponible",
  RESERVED: "reservado",
  SOLD: "vendido",
  ARCHIVED: "archivado",
} as const;

export default async function VehiclesPage() {
  const user = await getCurrentSeller();
  if (!user?.seller) {
    return null;
  }

  const vehicles = await prisma.vehicle.findMany({
    where: {
      sellerId: user.seller.id,
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      make: true,
      model: true,
      trim: true,
      year: true,
      price: true,
      mileageKm: true,
      transmission: true,
      fuelType: true,
      isNegotiable: true,
      acceptsTrade: true,
      status: true,
      externalLinks: {
        orderBy: { sortOrder: "asc" },
        select: { url: true },
      },
      city: { select: { name: true } },
      photos: {
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        take: 1,
        select: { id: true, altText: true },
      },
      seller: {
        select: {
          displayName: true,
          whatsapp: true,
          isVerified: true,
        },
      },
    },
  });

  return (
    <main className="flex flex-1 flex-col gap-6 py-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-nota text-primario font-semibold tracking-wide uppercase">
            Tus publicaciones
          </p>
          <h1 className="font-display text-titulo text-confianza mt-1 font-bold">
            Vehículos publicados
          </h1>
        </div>
        <Link
          href="/vehiculos/nuevo"
          className="rounded-control bg-primario flex min-h-12 items-center justify-center px-5 font-semibold text-white hover:bg-[#1749c7]"
        >
          Publicar vehículo
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <section className="rounded-tarjeta border-linea bg-tarjeta border p-8 text-center">
          <h2 className="font-display text-subtitulo font-bold">
            Todavía no tienes vehículos publicados
          </h2>
          <p className="text-secundario mt-2">
            Crea el primero para compartirlo con tus compradores.
          </p>
        </section>
      ) : (
        <ul className="flex flex-col items-start gap-6 sm:flex-row sm:flex-wrap">
          {vehicles.map((vehicle) => {
            const title = [
              vehicle.make,
              vehicle.model,
              vehicle.trim,
              vehicle.year,
            ]
              .filter(Boolean)
              .join(" ");
            const whatsapp = vehicle.seller.whatsapp?.replace(/\D/g, "");
            const whatsappNumber =
              whatsapp?.length === 10 ? `57${whatsapp}` : whatsapp;

            return (
              <li key={vehicle.id} className="w-full max-w-[360px]">
                <VehicleCard
                  listing={{
                    id: vehicle.id,
                    status: statusLabels[vehicle.status],
                    photoUrl: vehicle.photos[0]
                      ? `/media/vehicle-photos/${vehicle.photos[0].id}`
                      : undefined,
                    photoAlt: vehicle.photos[0]?.altText ?? title,
                    price: money.format(Number(vehicle.price)),
                    title,
                    specs: `${number.format(vehicle.mileageKm)} km · ${transmissionLabels[vehicle.transmission]} · ${fuelLabels[vehicle.fuelType]} · ${vehicle.city.name}`,
                    tags: [
                      ...(vehicle.isNegotiable ? ["Negociable"] : []),
                      ...(vehicle.acceptsTrade ? ["Acepta permuta"] : []),
                    ],
                    externalLinks: vehicle.externalLinks.map(({ url }) => url),
                    editHref:
                      vehicle.status === "SOLD" || vehicle.status === "ARCHIVED"
                        ? undefined
                        : `/vehiculos/${vehicle.id}/editar`,
                    seller: {
                      initials: vehicle.seller.displayName
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase(),
                      name: vehicle.seller.displayName,
                      verified: vehicle.seller.isVerified,
                    },
                    action: {
                      label: "Escribir por WhatsApp",
                      href: whatsappNumber
                        ? `https://wa.me/${whatsappNumber}`
                        : undefined,
                    },
                  }}
                />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
