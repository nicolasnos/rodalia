import { getCurrentSeller } from "@/lib/auth";

export const instant = false;

const sellerTypeLabels = {
  CASUAL: "Particular",
  RECURRING: "Vendedor recurrente",
  DEALERSHIP: "Compraventa o negocio",
} as const;

export default async function AccountPage() {
  const user = await getCurrentSeller();

  if (!user?.seller) {
    return null;
  }

  return (
    <main className="flex w-full max-w-3xl flex-1 flex-col self-center py-8">
      <section className="rounded-tarjeta bg-tarjeta p-6 shadow-[0_8px_24px_rgba(11,31,58,0.08)] sm:p-8">
        <p className="text-nota text-primario font-semibold tracking-wide uppercase">
          Perfil
        </p>
        <h1 className="font-display text-display text-confianza mt-2 font-bold">
          {user.seller.displayName}
        </h1>

        <dl className="mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-nota text-secundario">Tipo de vendedor</dt>
            <dd className="mt-1 font-medium">
              {sellerTypeLabels[user.seller.type]}
            </dd>
          </div>
          <div>
            <dt className="text-nota text-secundario">Ciudad</dt>
            <dd className="mt-1 font-medium">
              {user.seller.city.name}, {user.seller.city.department.name}
            </dd>
          </div>
          <div>
            <dt className="text-nota text-secundario">WhatsApp</dt>
            <dd className="mt-1 font-medium">
              {user.seller.whatsapp ?? "Sin registrar"}
            </dd>
          </div>
          <div>
            <dt className="text-nota text-secundario">Correo</dt>
            <dd className="mt-1 font-medium break-all">{user.email}</dd>
          </div>
        </dl>

        <p className="rounded-control bg-fondo text-nota text-secundario mt-8 p-4">
          Tus ventas confirmadas y reseñas serán las que construyan tu
          reputación. El sello verificado no hace parte de ningún plan de pago.
        </p>
      </section>
    </main>
  );
}
