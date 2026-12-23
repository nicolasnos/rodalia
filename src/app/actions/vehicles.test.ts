import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const transaction = {
    vehicle: { updateMany: vi.fn() },
    vehicleExternalLink: { deleteMany: vi.fn(), createMany: vi.fn() },
    vehiclePhoto: {
      updateMany: vi.fn(),
      deleteMany: vi.fn(),
      createMany: vi.fn(),
      update: vi.fn(),
    },
  };
  return {
    getCurrentSeller: vi.fn(),
    createVehicle: vi.fn(),
    findVehicle: vi.fn(),
    findCity: vi.fn(),
    findMarketplace: vi.fn(),
    transaction: vi.fn(async (callback) => callback(transaction)),
    transactionClient: transaction,
    processVehiclePhoto: vi.fn(),
    putStorageObject: vi.fn(),
    deleteStorageObjects: vi.fn(),
    revalidatePath: vi.fn(),
    redirect: vi.fn(),
  };
});

vi.mock("@/lib/auth", () => ({ getCurrentSeller: mocks.getCurrentSeller }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    vehicle: {
      create: mocks.createVehicle,
      findFirst: mocks.findVehicle,
    },
    city: { findFirst: mocks.findCity },
    marketplace: { findUnique: mocks.findMarketplace },
    $transaction: mocks.transaction,
  },
}));
vi.mock("@/lib/vehicle-photos", () => ({
  processVehiclePhoto: mocks.processVehiclePhoto,
  validatePhotoCount: (count: number) =>
    count >= 5 && count <= 8 ? null : "Debes dejar entre 5 y 8 fotos.",
  vehiclePhotoObjectKey: (vehicleId: string, photoId: string) =>
    `vehicles/${vehicleId}/${photoId}.webp`,
}));
vi.mock("@/lib/storage", () => ({
  putStorageObject: mocks.putStorageObject,
  deleteStorageObjects: mocks.deleteStorageObjects,
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

import { createVehicle, updateVehicle } from "./vehicles";

const photoIds = Array.from(
  { length: 5 },
  (_, index) => `00000000-0000-4000-8000-00000000000${index}`,
);

function completeFormData(mode: "create" | "edit" = "edit") {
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
    ownersCount: "2",
    licensePlate: "ABC123",
    plateDepartmentId: "11111111-1111-4111-8111-111111111111",
    plateCityId: "22222222-2222-4222-8222-222222222222",
    price: "72000000",
    externalLinks: "https://example.com/duster",
  }).forEach(([key, value]) => formData.set(key, value));
  formData.set("isNegotiable", "on");

  if (mode === "create") {
    const items = Array.from({ length: 5 }, (_, index) => ({
      kind: "new",
      index,
    }));
    formData.set("photoManifest", JSON.stringify({ items, primary: "new:0" }));
    for (let index = 0; index < 5; index++) {
      formData.append(
        "photos",
        new File(["photo"], `${index}.jpg`, { type: "image/jpeg" }),
      );
    }
  } else {
    formData.set(
      "photoManifest",
      JSON.stringify({
        items: photoIds.map((id) => ({ kind: "existing", id })),
        primary: `existing:${photoIds[0]}`,
      }),
    );
  }
  return formData;
}

describe("vehicle actions", () => {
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
    mocks.findCity.mockResolvedValue({ id: "city-plate" });
    mocks.findMarketplace.mockResolvedValue({ id: "marketplace-1" });
    mocks.findVehicle.mockResolvedValue({
      id: "vehicle-1",
      status: "PUBLISHED",
      photos: photoIds.map((id) => ({ id, objectKey: `${id}.webp` })),
    });
    mocks.processVehiclePhoto.mockResolvedValue({
      bytes: new Uint8Array([1]),
      contentType: "image/webp",
      byteSize: 1,
      width: 10,
      height: 10,
    });
    mocks.putStorageObject.mockResolvedValue(undefined);
    mocks.deleteStorageObjects.mockResolvedValue(undefined);
    mocks.transactionClient.vehicle.updateMany.mockResolvedValue({ count: 1 });
    mocks.createVehicle.mockResolvedValue({ id: "vehicle-1" });
  });

  it("crea enlaces normalizados y compensa objetos si falla Prisma", async () => {
    mocks.createVehicle.mockRejectedValueOnce(new Error("db"));

    const result = await createVehicle({}, completeFormData("create"));

    expect(mocks.putStorageObject).toHaveBeenCalledTimes(5);
    expect(mocks.createVehicle).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          externalLinks: {
            create: [
              expect.objectContaining({
                marketplaceId: "marketplace-1",
                url: "https://example.com/duster",
              }),
            ],
          },
        }),
      }),
    );
    expect(mocks.deleteStorageObjects).toHaveBeenCalledWith(
      expect.arrayContaining([expect.stringMatching(/^vehicles\//)]),
    );
    expect(result.values?.make).toBe("Renault");
  });

  it.each(["SOLD", "ARCHIVED"])(
    "bloquea %s antes de procesar fotos",
    async (status) => {
      mocks.findVehicle.mockResolvedValue({
        id: "vehicle-1",
        status,
        photos: [],
      });

      const result = await updateVehicle("vehicle-1", {}, completeFormData());

      expect(result.message).toMatch(/ya no se puede editar/i);
      expect(mocks.processVehiclePhoto).not.toHaveBeenCalled();
      expect(mocks.transaction).not.toHaveBeenCalled();
    },
  );

  it("envía null al limpiar opcionales y reemplaza enlaces", async () => {
    const formData = completeFormData();
    for (const field of [
      "trim",
      "interiorColor",
      "drivetrain",
      "doors",
      "seats",
      "ownersCount",
      "licensePlate",
      "plateDepartmentId",
      "plateCityId",
    ]) {
      formData.set(field, "");
    }

    await updateVehicle("vehicle-1", {}, formData);

    expect(mocks.transactionClient.vehicle.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          trim: null,
          interiorColor: null,
          drivetrain: null,
          doors: null,
          seats: null,
          ownersCount: null,
          licensePlate: null,
          plateCityId: null,
        }),
      }),
    );
    expect(
      mocks.transactionClient.vehicleExternalLink.createMany,
    ).toHaveBeenCalled();
  });

  it("rechaza IDs de fotos ajenas", async () => {
    const formData = completeFormData();
    formData.set(
      "photoManifest",
      JSON.stringify({
        items: [
          ...photoIds.slice(0, 4).map((id) => ({ kind: "existing", id })),
          {
            kind: "existing",
            id: "99999999-9999-4999-8999-999999999999",
          },
        ],
        primary: `existing:${photoIds[0]}`,
      }),
    );

    const result = await updateVehicle("vehicle-1", {}, formData);

    expect(result.errors?.photos?.[0]).toMatch(/ya no está disponible/i);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("conserva valores enviados después de un error de validación", async () => {
    const formData = completeFormData();
    formData.set("make", "");

    const result = await updateVehicle("vehicle-1", {}, formData);

    expect(result.values?.model).toBe("Duster");
    expect(result.revision).toBe(1);
    expect(result.errors?.make).toBeDefined();
  });
});
