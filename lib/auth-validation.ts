import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(
    z
      .email("Escribe un correo válido.")
      .max(254, "El correo es demasiado largo."),
  );

const password = z
  .string()
  .min(8, "Usa mínimo 8 caracteres.")
  .max(128, "Usa máximo 128 caracteres.");

export const registerSchema = z
  .object({
    email,
    password,
    confirmPassword: z.string(),
    displayName: z
      .string()
      .trim()
      .min(2, "Escribe al menos 2 caracteres.")
      .max(120, "Usa máximo 120 caracteres."),
    whatsapp: z
      .string()
      .trim()
      .regex(
        /^3\d{9}$/,
        "Escribe un celular colombiano de 10 dígitos, sin espacios.",
      ),
    sellerType: z.enum(["CASUAL", "RECURRING", "DEALERSHIP"], {
      error: "Elige un tipo de vendedor.",
    }),
    cityId: z.uuid("Elige una ciudad."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden.",
  });

export const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, "Escribe tu contraseña.")
    .max(128, "La contraseña es demasiado larga."),
});

export type AuthFormState = {
  errors?: Record<string, string[] | undefined>;
  message?: string;
};
