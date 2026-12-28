import { describe, expect, it } from "vitest";

import { vehicleSchema } from "./vehicle-validation";

const validVehicle = {
  vehicleType: "CAR",
  condition: "USED",
  make: "Mazda",
  model: "3",
  trim: "Touring",
  year: "2019",
  bodyType: "SEDAN",
  description: "Está al día de papeles y en muy buen estado general.",
  mileageKm: "62000",
  fuelType: "GASOLINE",
  transmission: "AUTOMATIC",
  drivetrain: "FWD",
  exteriorColor: "Gris",
  interiorColor: "",
  doors: "4",
  seats: "5",
  ownersCount: "2",
  licensePlate: "abc123",
  plateDepartmentId: "",
  plateCityId: "",
  price: "58900000",
  isNegotiable: true,
  acceptsTrade: false,
  externalLinks: ["https://example.com/publicacion"],
  photoManifest: JSON.stringify({ items: [], primary: "foto" }),
};

describe("vehicleSchema", () => {
  it("acepta una camioneta completa y normaliza la placa", () => {
    const result = vehicleSchema.safeParse({
      ...validVehicle,
      vehicleType: "CAMIONETA",
      bodyType: "SUV",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.licensePlate).toBe("ABC123");
      expect(result.data.price).toBe(58_900_000);
    }
  });

  it("acepta una moto sin campos de carro", () => {
    const result = vehicleSchema.safeParse({
      ...validVehicle,
      vehicleType: "MOTORCYCLE",
      bodyType: null,
      drivetrain: null,
      interiorColor: null,
      doors: null,
      seats: null,
    });

    expect(result.success).toBe(true);
  });

  it("exige carrocería para carros y camionetas", () => {
    const result = vehicleSchema.safeParse({
      ...validVehicle,
      bodyType: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.bodyType).toContain(
        "Elige la carrocería.",
      );
    }
  });

  it("rechaza datos fuera de los límites del formulario", () => {
    const result = vehicleSchema.safeParse({
      ...validVehicle,
      price: "0",
      mileageKm: "-1",
      externalLinks: ["no-es-url"],
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      expect(errors.price).toBeDefined();
      expect(errors.mileageKm).toBeDefined();
      expect(errors.externalLinks).toBeDefined();
    }
  });

  it.each([
    "http://example.com",
    "javascript:alert(1)",
    "https://usuario:clave@example.com",
  ])("rechaza el enlace inseguro %s", (url) => {
    const result = vehicleSchema.safeParse({
      ...validVehicle,
      externalLinks: [url],
    });
    expect(result.success).toBe(false);
  });

  it("acepta propietarios y exige que departamento y ciudad vayan juntos", () => {
    const valid = vehicleSchema.safeParse({
      ...validVehicle,
      plateDepartmentId: "11111111-1111-4111-8111-111111111111",
      plateCityId: "22222222-2222-4222-8222-222222222222",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.ownersCount).toBe(2);
    }

    const invalid = vehicleSchema.safeParse({
      ...validVehicle,
      plateDepartmentId: "11111111-1111-4111-8111-111111111111",
    });
    expect(invalid.success).toBe(false);
  });
});
