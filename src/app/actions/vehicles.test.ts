import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getCurrentSeller: vi.fn(),
  createVehicle: vi.fn(),
  findVehicle: vi.fn(),
  updateVehicle: vi.fn(),
  saveVehiclePhotos: vi.fn(),
  removeVehiclePhotos: vi.fn(),
  removeStoredVehiclePhotos: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getCurrentSeller: mocks.getCurrentSeller,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    vehicle: {
      create: mocks.createVehicle,
      findFirst: mocks.findVehicle,
      update: mocks.updateVehicle,
    },
  },
}));
vi.mock("@/lib/vehicle-photos", () => ({
  saveVehiclePhotos: mocks.saveVehiclePhotos,
  removeVehiclePhotos: mocks.removeVehiclePhotos,
  removeStoredVehiclePhotos: mocks.removeStoredVehiclePhotos,
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

import { createVehicle, updateVehicle } from "./vehicles";

function completeFormData() {
  const formData = new FormData();
  Object.entries({
    vehicleType: "CAMIONETA",
    condition: "USED",
    make: "Renault",
    model: "Duster",
    trim: "Intens",
    year: "2021",
    bodyType: "SUV",
    description: "Camioneta cuidada, con papeles al día y lista para traspaso.",
    mileageKm: "45000",
    fuelType: "GASOLINE",
    transmission: "MANUAL",
    drivetrain: "FWD",
    exteriorColor: "Blanco",
    interiorColor: "Negro",
    doors: "5",
    seats: "5",
    licensePlate: "ABC123",
    price: "72000000",
    relevantLinks: "https://example.com/duster",
  }).forEach(([key, value]) => formData.set(key, value));
  formData.set("isNegotiable", "on");
  formData.set(
    "photos",
    new File([new Uint8Array([0xff, 0xd8, 0xff])], "carro.jpg", {
      type: "image/jpeg",
    }),
  );
  return formData;
}

describe("createVehicle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCurrentSeller.mockResolvedValue({
      seller: {
        id: "seller-1",
        status: "ACTIVE",
        whatsapp: "3001234567",
        cityId: "city-1",
        neighborhoodId: null,
      },
    });
    mocks.saveVehiclePhotos.mockResolvedValue({
      photos: [
        {
          url: "/uploads/vehicles/photo.jpg",
          absolutePath: "C:/photo.jpg",
        },
      ],
    });
    mocks.createVehicle.mockResolvedValue({ id: "vehicle-1" });
    mocks.findVehicle.mockResolvedValue({
      id: "vehicle-1",
      photos: [{ url: "https://example.com/old.jpg" }],
    });
    mocks.updateVehicle.mockResolvedValue({ id: "vehicle-1" });
    mocks.removeStoredVehiclePhotos.mockResolvedValue(undefined);
  });

  it("publica el vehículo para el vendedor autenticado", async () => {
    await createVehicle({}, completeFormData());

    expect(mocks.createVehicle).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sellerId: "seller-1",
          cityId: "city-1",
          vehicleType: "CAMIONETA",
          status: "PUBLISHED",
          relevantLinks: ["https://example.com/duster"],
          photos: {
            create: [
              expect.objectContaining({
                isPrimary: true,
                sortOrder: 0,
              }),
            ],
          },
        }),
      }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/vehiculos");
    expect(mocks.redirect).toHaveBeenCalledWith("/vehiculos");
  });

  it("no permite publicar sin WhatsApp", async () => {
    mocks.getCurrentSeller.mockResolvedValue({
      seller: {
        id: "seller-1",
        status: "ACTIVE",
        whatsapp: null,
      },
    });

    const result = await createVehicle({}, completeFormData());

    expect(result.message).toMatch(/WhatsApp/i);
    expect(mocks.saveVehiclePhotos).not.toHaveBeenCalled();
    expect(mocks.createVehicle).not.toHaveBeenCalled();
  });

  it("no permite publicar sin una sesión de vendedor", async () => {
    mocks.getCurrentSeller.mockResolvedValue(null);

    const result = await createVehicle({}, completeFormData());

    expect(result.message).toMatch(/iniciar sesión/i);
    expect(mocks.createVehicle).not.toHaveBeenCalled();
  });
});

describe("updateVehicle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getCurrentSeller.mockResolvedValue({
      seller: {
        id: "seller-1",
        status: "ACTIVE",
        whatsapp: "3001234567",
      },
    });
    mocks.findVehicle.mockResolvedValue({
      id: "vehicle-1",
      photos: [{ url: "https://example.com/old.jpg" }],
    });
    mocks.saveVehiclePhotos.mockResolvedValue({
      photos: [
        {
          url: "/uploads/vehicles/new-photo.jpg",
          absolutePath: "C:/new-photo.jpg",
        },
      ],
    });
    mocks.updateVehicle.mockResolvedValue({ id: "vehicle-1" });
  });

  it("actualiza únicamente una publicación del vendedor y reemplaza fotos", async () => {
    await updateVehicle("vehicle-1", {}, completeFormData());

    expect(mocks.findVehicle).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "vehicle-1", sellerId: "seller-1" },
      }),
    );
    expect(mocks.updateVehicle).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "vehicle-1" },
        data: expect.objectContaining({
          make: "Renault",
          photos: expect.objectContaining({
            deleteMany: {},
          }),
        }),
      }),
    );
    expect(mocks.removeStoredVehiclePhotos).toHaveBeenCalledWith([
      "https://example.com/old.jpg",
    ]);
    expect(mocks.redirect).toHaveBeenCalledWith("/vehiculos");
  });

  it("rechaza la edición si la publicación no pertenece al vendedor", async () => {
    mocks.findVehicle.mockResolvedValue(null);

    const result = await updateVehicle("vehicle-2", {}, completeFormData());

    expect(result.message).toMatch(/publicación tuya/i);
    expect(mocks.updateVehicle).not.toHaveBeenCalled();
    expect(mocks.saveVehiclePhotos).not.toHaveBeenCalled();
  });

  it("conserva las fotos actuales cuando no se eligen reemplazos", async () => {
    const formData = completeFormData();
    formData.delete("photos");

    await updateVehicle("vehicle-1", {}, formData);

    expect(mocks.saveVehiclePhotos).not.toHaveBeenCalled();
    expect(mocks.updateVehicle).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ photos: undefined }),
      }),
    );
    expect(mocks.removeVehiclePhotos).not.toHaveBeenCalled();
    expect(mocks.removeStoredVehiclePhotos).not.toHaveBeenCalled();
  });

  it("no falla el guardado si no puede borrar un archivo anterior", async () => {
    mocks.removeStoredVehiclePhotos.mockRejectedValue(
      new Error("No se pudo borrar"),
    );

    await updateVehicle("vehicle-1", {}, completeFormData());

    expect(mocks.updateVehicle).toHaveBeenCalledOnce();
    expect(mocks.redirect).toHaveBeenCalledWith("/vehiculos");
  });
});
