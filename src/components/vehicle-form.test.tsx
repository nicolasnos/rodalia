import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/app/actions/vehicles", () => ({
  createVehicle: vi.fn(),
  updateVehicle: vi.fn(),
}));

import {
  CreateVehicleForm,
  EditVehicleForm,
  type VehicleFormValues,
} from "./vehicle-form";

afterEach(cleanup);

const vehicle: VehicleFormValues = {
  id: "vehicle-1",
  vehicleType: "CAMIONETA",
  condition: "USED",
  make: "Renault",
  model: "Duster",
  trim: "Intens",
  year: 2021,
  bodyType: "SUV",
  description: "Camioneta cuidada y con todos sus papeles al día.",
  mileageKm: 45000,
  fuelType: "GASOLINE",
  transmission: "AUTOMATIC",
  drivetrain: "FWD",
  exteriorColor: "Blanco",
  interiorColor: "Negro",
  doors: 5,
  seats: 5,
  licensePlate: "ABC123",
  price: "72000000",
  isNegotiable: true,
  acceptsTrade: true,
  relevantLinks: ["https://example.com/duster"],
  photoCount: 3,
};

describe("VehicleForm en edición", () => {
  it("muestra los datos guardados como valores editables", () => {
    render(<EditVehicleForm hasWhatsapp vehicle={vehicle} />);

    expect(screen.getByLabelText("Tipo")).toHaveValue("CAMIONETA");
    expect(screen.getByLabelText("Marca")).toHaveValue("Renault");
    expect(screen.getByLabelText("Línea o modelo")).toHaveValue("Duster");
    expect(screen.getByLabelText("Precio en pesos")).toHaveValue(72_000_000);
    expect(screen.getByLabelText("El precio es negociable")).toBeChecked();
    expect(screen.getByLabelText("Fotos del vehículo")).not.toBeRequired();
    expect(
      screen.getByRole("button", { name: "Guardar cambios" }),
    ).toBeInTheDocument();
  });

  it("mantiene la creación en una frontera separada", () => {
    const view = render(<CreateVehicleForm hasWhatsapp />);
    const form = within(view.container);

    expect(form.getByLabelText("Marca")).toHaveValue("");
    expect(form.getByLabelText("Fotos del vehículo")).toBeRequired();
    expect(
      form.getByRole("button", { name: "Publicar vehículo" }),
    ).toBeInTheDocument();
    expect(form.queryByText(/la publicación tiene/i)).not.toBeInTheDocument();
  });
});
