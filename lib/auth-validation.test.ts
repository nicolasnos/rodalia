import { describe, expect, it } from "vitest";

import { loginSchema, registerSchema } from "./auth-validation";

describe("auth validation", () => {
  const validRegistration = {
    email: "vendedor@rodalia.co",
    password: "segura-123",
    confirmPassword: "segura-123",
    displayName: "Autos del Barrio",
    whatsapp: "3001234567",
    sellerType: "DEALERSHIP",
    cityId: "20eb5c55-3426-4450-83b8-bf3ea642084d",
  };

  it("normaliza el correo de un registro válido", () => {
    const result = registerSchema.parse({
      ...validRegistration,
      email: "  VENDEDOR@RODALIA.CO ",
    });

    expect(result.email).toBe("vendedor@rodalia.co");
  });

  it("rechaza contraseñas distintas y celulares no colombianos", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: "no-coincide",
      whatsapp: "123",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      expect(errors.confirmPassword).toBeDefined();
      expect(errors.whatsapp).toBeDefined();
    }
  });

  it("exige contraseña al iniciar sesión", () => {
    expect(
      loginSchema.safeParse({
        email: "vendedor@rodalia.co",
        password: "",
      }).success,
    ).toBe(false);
  });
});
