import { z } from "zod";

const currentYear = new Date().getFullYear();
const optionalText = (max: number) =>
  z.preprocess(
    (value) => value ?? "",
    z
      .string()
      .trim()
      .max(max, `Usa máximo ${max} caracteres.`)
      .transform((value) => value || undefined),
  );
const optionalPositiveInteger = z.preprocess(
  (value) => value ?? "",
  z
    .union([z.literal(""), z.coerce.number().int().positive()])
    .transform((value) => value || undefined),
);
const optionalNonnegativeInteger = z.preprocess(
  (value) => value ?? "",
  z
    .union([z.literal(""), z.coerce.number().int().min(0).max(20)])
    .transform((value) => (value === "" ? undefined : value)),
);
const optionalUuid = z.preprocess(
  (value) => value ?? "",
  z.union([z.literal(""), z.uuid()]).transform((value) => value || undefined),
);
const httpsUrl = z
  .url("Revisa este enlace.")
  .max(2000)
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        Boolean(url.hostname) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "El enlace debe usar HTTPS y no incluir credenciales.");

export const vehicleSchema = z
  .object({
    vehicleType: z.enum(["CAR", "MOTORCYCLE", "CAMIONETA"], {
      error: "Elige un tipo de vehículo.",
    }),
    condition: z.enum(["NEW", "USED"], {
      error: "Elige si es nuevo o usado.",
    }),
    make: z.string().trim().min(2, "Escribe la marca.").max(80),
    model: z.string().trim().min(1, "Escribe la línea o modelo.").max(80),
    trim: optionalText(100),
    year: z.coerce
      .number()
      .int()
      .min(1990, "El año mínimo es 1990.")
      .max(currentYear + 1, "Revisa el año."),
    bodyType: z.preprocess(
      (value) => value ?? "",
      z
        .enum([
          "SEDAN",
          "HATCHBACK",
          "SUV",
          "PICKUP",
          "COUPE",
          "CONVERTIBLE",
          "VAN",
          "WAGON",
          "OTHER",
          "",
        ])
        .transform((value) => value || undefined),
    ),
    description: z
      .string()
      .trim()
      .min(20, "Cuenta un poco más del vehículo (mínimo 20 caracteres).")
      .max(2000, "Usa máximo 2.000 caracteres."),
    mileageKm: z.coerce.number().int().min(0).max(2_000_000),
    fuelType: z.enum([
      "GASOLINE",
      "DIESEL",
      "HYBRID",
      "PLUG_IN_HYBRID",
      "ELECTRIC",
      "LPG",
      "OTHER",
    ]),
    transmission: z.enum([
      "MANUAL",
      "AUTOMATIC",
      "CVT",
      "DUAL_CLUTCH",
      "OTHER",
    ]),
    drivetrain: z.preprocess(
      (value) => value ?? "",
      z
        .enum(["FWD", "RWD", "AWD", "FOUR_WD", "OTHER", ""])
        .transform((value) => value || undefined),
    ),
    exteriorColor: z.string().trim().min(2, "Escribe el color.").max(60),
    interiorColor: optionalText(60),
    doors: optionalPositiveInteger,
    seats: optionalPositiveInteger,
    ownersCount: optionalNonnegativeInteger,
    licensePlate: z
      .string()
      .trim()
      .toUpperCase()
      .max(10, "Revisa la placa.")
      .transform((value) => value || undefined),
    plateDepartmentId: optionalUuid,
    plateCityId: optionalUuid,
    price: z.coerce
      .number()
      .positive("Escribe un precio mayor que cero.")
      .max(99_999_999_999),
    isNegotiable: z.coerce.boolean(),
    acceptsTrade: z.coerce.boolean(),
    externalLinks: z.array(httpsUrl).max(5, "Agrega máximo 5 enlaces."),
    photoManifest: z.string().min(2, "Revisa la selección de fotos."),
  })
  .superRefine((data, ctx) => {
    if (data.condition === "NEW" && data.mileageKm > 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["mileageKm"],
        message: "Un vehículo nuevo no puede superar 1.000 km.",
      });
    }

    if (Boolean(data.plateDepartmentId) !== Boolean(data.plateCityId)) {
      ctx.addIssue({
        code: "custom",
        path: ["plateCityId"],
        message: "Elige departamento y ciudad de placa.",
      });
    }

    if (data.vehicleType !== "MOTORCYCLE" && !data.bodyType) {
      ctx.addIssue({
        code: "custom",
        path: ["bodyType"],
        message: "Elige la carrocería.",
      });
    }
  });

export type VehicleSubmittedValues = {
  [key: string]: string | boolean | string[];
};

export type VehicleFormState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
  values?: VehicleSubmittedValues;
  revision?: number;
};

export function vehicleInputFromFormData(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "");
  const values: VehicleSubmittedValues = {
    vehicleType: text("vehicleType"),
    condition: text("condition"),
    make: text("make"),
    model: text("model"),
    trim: text("trim"),
    year: text("year"),
    bodyType: text("bodyType"),
    description: text("description"),
    mileageKm: text("mileageKm"),
    fuelType: text("fuelType"),
    transmission: text("transmission"),
    drivetrain: text("drivetrain"),
    exteriorColor: text("exteriorColor"),
    interiorColor: text("interiorColor"),
    doors: text("doors"),
    seats: text("seats"),
    ownersCount: text("ownersCount"),
    licensePlate: text("licensePlate"),
    plateDepartmentId: text("plateDepartmentId"),
    plateCityId: text("plateCityId"),
    price: text("price"),
    isNegotiable: formData.get("isNegotiable") === "on",
    acceptsTrade: formData.get("acceptsTrade") === "on",
    externalLinks: Array.from(
      new Set(
        text("externalLinks")
          .split(/\r?\n/)
          .map((value) => value.trim())
          .filter(Boolean),
      ),
    ),
    photoManifest: text("photoManifest"),
  };
  return values;
}
