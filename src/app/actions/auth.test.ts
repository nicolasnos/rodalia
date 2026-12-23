import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUser: vi.fn(),
  createUser: vi.fn(),
  findCity: vi.fn(),
  hashPassword: vi.fn(),
  verifyPassword: vi.fn(),
  createSession: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: mocks.findUser,
      create: mocks.createUser,
    },
    city: { findUnique: mocks.findCity },
  },
}));
vi.mock("@/lib/password", () => ({
  hashPassword: mocks.hashPassword,
  verifyPassword: mocks.verifyPassword,
}));
vi.mock("@/lib/session", () => ({
  createSession: mocks.createSession,
  deleteSession: vi.fn(),
}));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

import { loginSeller, registerSeller } from "./auth";

describe("auth actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("no crea sesión cuando la contraseña es incorrecta", async () => {
    mocks.findUser.mockResolvedValue({
      id: "user-1",
      passwordHash: "hash",
      status: "ACTIVE",
      seller: { id: "seller-1" },
    });
    mocks.verifyPassword.mockResolvedValue(false);

    const formData = new FormData();
    formData.set("email", "vendedor@rodalia.co");
    formData.set("password", "incorrecta");

    const result = await loginSeller({}, formData);

    expect(result.message).toBe(
      "No pudimos iniciar sesión con ese correo y contraseña.",
    );
    expect(mocks.createSession).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("permite registrar un vendedor como recurrente", async () => {
    mocks.findUser.mockResolvedValue(null);
    mocks.findCity.mockResolvedValue({
      id: "20eb5c55-3426-4450-83b8-bf3ea642084d",
    });
    mocks.hashPassword.mockResolvedValue("password-hash");
    mocks.createUser.mockResolvedValue({ id: "user-2" });

    const formData = new FormData();
    formData.set("email", "recurrente@rodalia.co");
    formData.set("password", "segura-123");
    formData.set("confirmPassword", "segura-123");
    formData.set("displayName", "Carros del Barrio");
    formData.set("whatsapp", "3001234567");
    formData.set("sellerType", "RECURRING");
    formData.set("cityId", "20eb5c55-3426-4450-83b8-bf3ea642084d");

    await registerSeller({}, formData);

    expect(mocks.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          seller: {
            create: expect.objectContaining({ type: "RECURRING" }),
          },
        }),
      }),
    );
    expect(mocks.createSession).toHaveBeenCalledWith("user-2");
    expect(mocks.redirect).toHaveBeenCalledWith("/cuenta");
  });
});
