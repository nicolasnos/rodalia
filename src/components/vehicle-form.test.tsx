import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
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
  ownersCount: 2,
  licensePlate: "ABC123",
  plateCity: {
    id: "22222222-2222-4222-8222-222222222222",
    departmentId: "11111111-1111-4111-8111-111111111111",
  },
  price: "72000000",
  isNegotiable: true,
  acceptsTrade: true,
  externalLinks: ["https://example.com/duster"],
  photos: Array.from({ length: 5 }, (_, index) => ({
    id: `00000000-0000-4000-8000-00000000000${index}`,
    url: `/foto-${index}.webp`,
    isPrimary: index === 0,
  })),
};
const departments = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Antioquia",
    cities: [
      {
        id: "22222222-2222-4222-8222-222222222222",
        name: "Medellín",
      },
    ],
  },
];

describe("VehicleForm en edición", () => {
  it("muestra los datos guardados como valores editables", () => {
    render(
      <EditVehicleForm
        hasWhatsapp
        departments={departments}
        vehicle={vehicle}
      />,
    );

    expect(screen.getByLabelText("Tipo")).toHaveValue("CAMIONETA");
    expect(screen.getByLabelText("Marca")).toHaveValue("Renault");
    expect(screen.getByLabelText("Línea o modelo")).toHaveValue("Duster");
    expect(screen.getByLabelText("Precio en pesos")).toHaveValue(72_000_000);
    expect(screen.getByLabelText("El precio es negociable")).toBeChecked();
    expect(
      screen.getByLabelText(/Número de propietarios anteriores/),
    ).toHaveValue(2);
    expect(screen.getByLabelText(/Ciudad de la placa/)).toHaveValue(
      vehicle.plateCity?.id,
    );
    expect(screen.getByText("5 de 8 fotos")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Guardar cambios" }),
    ).toBeInTheDocument();
  });

  it("mantiene la creación en una frontera separada", () => {
    const view = render(
      <CreateVehicleForm hasWhatsapp departments={departments} />,
    );
    const form = within(view.container);

    expect(form.getByLabelText("Marca")).toHaveValue("");
    expect(form.getByLabelText(/Fotos del vehículo/i)).not.toBeRequired();
    expect(
      form.getByRole("button", { name: "Publicar vehículo" }),
    ).toBeInTheDocument();
    expect(form.queryByText(/la publicación tiene/i)).not.toBeInTheDocument();
  });

  it("permite eliminar, reordenar y cambiar la portada", () => {
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:foto-nueva"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    render(
      <EditVehicleForm
        hasWhatsapp
        departments={departments}
        vehicle={vehicle}
      />,
    );

    fireEvent.change(screen.getByLabelText("Fotos del vehículo"), {
      target: {
        files: [new File(["foto"], "nueva.jpg", { type: "image/jpeg" })],
      },
    });
    expect(screen.getByText("6 de 8 fotos")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /Eliminar/ })[0]);
    expect(screen.getByText("5 de 8 fotos")).toBeInTheDocument();

    const covers = screen.getAllByRole("radio", { name: "Portada" });
    fireEvent.click(covers[1]);
    expect(covers[1]).toBeChecked();

    const moveAfter = screen.getAllByRole("button", { name: /después/ })[0];
    fireEvent.click(moveAfter);
    const manifest = document.querySelector<HTMLInputElement>(
      'input[name="photoManifest"]',
    );
    expect(manifest?.value).toContain('"primary":"existing:');
  });
});
