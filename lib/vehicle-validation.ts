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
    licensePlate: z
      .string()
      .trim()
      .toUpperCase()
      .max(10, "Revisa la placa.")
      .transform((value) => value || undefined),
    price: z.coerce
      .number()
      .positive("Escribe un precio mayor que cero.")
      .max(99_999_999_999),
    isNegotiable: z.coerce.boolean(),
    acceptsTrade: z.coerce.boolean(),
    relevantLinks: z
      .array(z.url("Revisa este enlace.").max(2000))
      .max(5, "Agrega máximo 5 enlaces."),
  })
  .superRefine((data, ctx) => {
    if (data.condition === "NEW" && data.mileageKm > 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["mileageKm"],
        message: "Un vehículo nuevo no puede superar 1.000 km.",
      });
    }

    if (data.vehicleType === "MOTORCYCLE") {
      return;
    }

    if (!data.bodyType) {
      ctx.addIssue({
        code: "custom",
        path: ["bodyType"],
        message: "Elige la carrocería.",
      });
    }
  });

export type VehicleFormState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
};

export function vehicleInputFromFormData(formData: FormData) {
  return {
    vehicleType: formData.get("vehicleType"),
    condition: formData.get("condition"),
    make: formData.get("make"),
    model: formData.get("model"),
    trim: formData.get("trim"),
    year: formData.get("year"),
    bodyType: formData.get("bodyType"),
    description: formData.get("description"),
    mileageKm: formData.get("mileageKm"),
    fuelType: formData.get("fuelType"),
    transmission: formData.get("transmission"),
    drivetrain: formData.get("drivetrain"),
    exteriorColor: formData.get("exteriorColor"),
    interiorColor: formData.get("interiorColor"),
    doors: formData.get("doors"),
    seats: formData.get("seats"),
    licensePlate: formData.get("licensePlate"),
    price: formData.get("price"),
    isNegotiable: formData.get("isNegotiable") === "on",
    acceptsTrade: formData.get("acceptsTrade") === "on",
    relevantLinks: String(formData.get("relevantLinks") ?? "")
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean),
  };
}
