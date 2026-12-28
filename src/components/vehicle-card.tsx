import Image from "next/image";
import Link from "next/link";

export type VehicleStatus =
  "borrador" | "disponible" | "reservado" | "vendido" | "archivado";

export type VehicleListing = {
  id: string;
  status: VehicleStatus;
  photoUrl?: string;
  photoAlt?: string;
  price: string;
  title: string;
  specs: string;
  tags?: string[];
  externalLinks?: string[];
  editHref?: string;
  seller: {
    initials: string;
    name: string;
    verified?: boolean;
    rating?: string;
    sales?: string;
    note?: string;
  };
  action: {
    label: string;
    href?: string;
  };
};

const photoTone: Record<VehicleStatus, string> = {
  borrador: "bg-[linear-gradient(180deg,#64748b_0%,#334155_100%)]",
  disponible: "bg-[linear-gradient(180deg,#3d7bff_0%,#1a4fd4_100%)]",
  reservado: "bg-[linear-gradient(180deg,#d97706_0%,#92400e_100%)]",
  vendido: "bg-[linear-gradient(180deg,#24344a_0%,#121c2c_100%)]",
  archivado: "bg-[linear-gradient(180deg,#64748b_0%,#334155_100%)]",
};
const statusLabels: Record<VehicleStatus, string> = {
  borrador: "Borrador",
  disponible: "Disponible",
  reservado: "Reservado",
  vendido: "Vendido",
  archivado: "Archivado",
};

export function VehicleCard({ listing }: { listing: VehicleListing }) {
  const sold = listing.status === "vendido";
  const unavailable = sold || listing.status === "archivado";

  return (
    <article className="rounded-tarjeta bg-tarjeta flex w-full max-w-[360px] flex-col overflow-hidden shadow-[0_8px_24px_rgba(11,31,58,0.08)]">
      <div
        className={`relative flex h-[168px] items-center justify-center ${photoTone[listing.status]}`}
      >
        {listing.photoUrl ? (
          <Image
            src={listing.photoUrl}
            alt={listing.photoAlt ?? listing.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, 360px"
            className="object-cover"
          />
        ) : null}
        <span
          className={`text-nota absolute top-3 left-3 z-[1] rounded-full px-3 py-1 font-medium text-white ${
            sold ? "bg-confianza" : "bg-sello"
          }`}
        >
          {statusLabels[listing.status]}
        </span>
        {!listing.photoUrl ? (
          <p className="font-display text-cuerpo font-bold tracking-wide text-white">
            Sin foto
          </p>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-4">
        <div className="flex flex-col gap-1">
          <p
            className={`font-display text-[28px] leading-none font-bold tracking-tight ${
              sold ? "text-secundario" : "text-confianza"
            }`}
          >
            {listing.price}
          </p>
          <h2
            className={`font-display text-subtitulo font-bold ${
              sold ? "text-secundario" : "text-confianza"
            }`}
          >
            {listing.title}
          </h2>
          <p className="text-nota text-secundario">{listing.specs}</p>
        </div>

        {listing.tags && listing.tags.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {listing.tags.map((tag) => (
              <li
                key={tag}
                className="border-linea text-nota text-confianza rounded-full border px-3 py-1"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        {listing.externalLinks && listing.externalLinks.length > 0 ? (
          <div className="text-nota">
            <p className="text-secundario">Enlaces aportados por el vendedor</p>
            <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              {listing.externalLinks.map((url, index) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer nofollow"
                    className="text-primario font-semibold hover:underline"
                  >
                    Ver enlace {index + 1}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-auto flex items-center gap-3 pt-1">
          <span
            aria-hidden
            className="bg-confianza text-nota grid size-10 shrink-0 place-items-center rounded-full font-semibold text-white"
          >
            {listing.seller.initials}
          </span>
          <div className="min-w-0">
            <p className="text-cuerpo text-confianza font-semibold">
              {listing.seller.name}
            </p>
            {listing.seller.verified ? (
              <p className="text-nota text-sello font-medium">
                <span aria-hidden>✓ </span>
                Verificado
                {listing.seller.rating ? ` · ${listing.seller.rating}` : ""}
                {listing.seller.sales ? ` · ${listing.seller.sales}` : ""}
              </p>
            ) : null}
            {listing.seller.note ? (
              <p className="text-nota text-secundario">{listing.seller.note}</p>
            ) : null}
          </div>
        </div>

        {listing.editHref ? (
          <Link
            href={listing.editHref}
            className="rounded-control border-linea text-cuerpo text-confianza hover:border-primario flex h-12 w-full items-center justify-center border font-semibold"
          >
            Editar publicación
          </Link>
        ) : null}

        {unavailable || !listing.action.href ? (
          <button
            type="button"
            disabled
            className="rounded-control text-cuerpo text-secundario mt-1 flex h-12 w-full items-center justify-center bg-[#e7ebf1] font-semibold"
          >
            {listing.action.label}
          </button>
        ) : (
          <a
            href={listing.action.href}
            className="rounded-control bg-energia text-cuerpo text-confianza mt-1 flex h-12 w-full items-center justify-center gap-2 font-semibold"
          >
            <WhatsAppIcon />
            {listing.action.label}
          </a>
        )}
      </div>
    </article>
  );
}

function WhatsAppIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-current">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10.1 10.1 0 0 0 4.65 1.12h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm5.76 13.92c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.81-.11-.42-.14-.95-.31-1.64-.6-2.88-1.24-4.76-4.14-4.9-4.33-.14-.2-1.16-1.54-1.16-2.94 0-1.4.73-2.08 1-2.37.24-.26.64-.38 1.02-.38.12 0 .23 0 .33.01.3.01.45.03.65.5.24.58.82 2 .89 2.15.07.14.12.32.02.51-.1.2-.14.32-.28.49-.14.17-.3.38-.42.51-.14.14-.28.3-.12.57.16.26.7 1.16 1.51 1.88 1.04.92 1.91 1.21 2.18 1.35.27.14.43.12.59-.07.16-.2.68-.79.86-1.06.18-.26.36-.22.6-.13.24.08 1.54.73 1.8.86.27.14.44.2.51.31.06.12.06.67-.18 1.35Z" />
    </svg>
  );
}
