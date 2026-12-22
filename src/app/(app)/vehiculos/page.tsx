import { VehicleCard } from "@/components/vehicle-card";
import { activeVehicleListings } from "@/lib/mock-listings";

export default function VehiclesPage() {
  return (
    <main className="flex flex-1 flex-col gap-6 py-8">
      <div>
        <p className="text-nota text-primario font-semibold tracking-wide uppercase">
          Publicaciones activas
        </p>
        <h1 className="font-display text-titulo text-confianza mt-1 font-bold">
          Vehículos en venta
        </h1>
      </div>

      <ul className="flex flex-col items-start gap-6 sm:flex-row sm:flex-wrap">
        {activeVehicleListings.map((listing) => (
          <li key={listing.id} className="w-full max-w-[360px]">
            <VehicleCard listing={listing} />
          </li>
        ))}
      </ul>
    </main>
  );
}
