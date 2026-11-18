import {
  VehicleCard,
  type VehicleListing,
} from "@/components/vehicle-card";

const listings: VehicleListing[] = [
  {
    id: "mazda-3-touring-2019",
    status: "disponible",
    photoLabel: "FOTO 1 de 6",
    price: "$ 58.900.000",
    title: "Mazda 3 Touring 2019",
    specs: "62.000 km · Automática · Gasolina · Bogotá",
    tags: ["Negociable", "Acepta permuta"],
    seller: {
      initials: "JR",
      name: "Autos JR",
      verified: true,
      rating: "4,9 ★",
      sales: "18 ventas",
    },
    action: {
      label: "Escribir por WhatsApp",
      href: "https://wa.me/573000000000",
    },
  },
  {
    id: "renault-duster-2017",
    status: "vendido",
    photoLabel: "FOTO 1 de 6",
    price: "$ 41.500.000",
    title: "Renault Duster 2017",
    specs: "88.000 km · Manual · Gasolina · Bogotá",
    seller: {
      initials: "JR",
      name: "Autos JR",
      note: "Venta confirmada por el comprador",
    },
    action: {
      label: "Ya no está disponible",
    },
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <h1 className="font-display text-titulo font-bold text-confianza">
        Tarjeta de vehículo: disponible y vendido
      </h1>
      <ul className="flex flex-col items-start gap-6 sm:flex-row sm:flex-wrap">
        {listings.map((listing) => (
          <li key={listing.id}>
            <VehicleCard listing={listing} />
          </li>
        ))}
      </ul>
    </main>
  );
}
