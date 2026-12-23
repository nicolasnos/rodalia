import type { VehicleListing } from "@/components/vehicle-card";

export const activeVehicleListings: VehicleListing[] = [
  {
    id: "mazda-3-touring-2019",
    status: "disponible",
    photoAlt: "Mazda 3 Touring 2019",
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
];
