import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  getCurrentSeller: vi.fn().mockResolvedValue({
    seller: { id: "seller-1" },
  }),
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    vehicle: {
      findMany: vi.fn().mockResolvedValue([
        {
          id: "vehicle-1",
          make: "Mazda",
          model: "3",
          trim: "Touring",
          year: 2019,
          price: "58900000",
          mileageKm: 62000,
          transmission: "AUTOMATIC",
          fuelType: "GASOLINE",
          isNegotiable: true,
          acceptsTrade: true,
          status: "PUBLISHED",
          externalLinks: [],
          city: { name: "Bogotá" },
          photos: [],
          seller: {
            displayName: "Autos JR",
            whatsapp: "3001234567",
            isVerified: true,
          },
        },
      ]),
    },
  },
}));

import VehiclesPage from "./page";

describe("VehiclesPage", () => {
  it("muestra las publicaciones activas del vendedor", async () => {
    render(await VehiclesPage());

    expect(
      screen.getByRole("heading", { name: /vehículos publicados/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /mazda 3 touring 2019/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /publicar vehículo/i }),
    ).toHaveAttribute("href", "/vehiculos/nuevo");
    expect(
      screen.getByRole("link", { name: /editar publicación/i }),
    ).toHaveAttribute("href", "/vehiculos/vehicle-1/editar");
  });
});
