import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "./password";

describe("password helpers", () => {
  it("verifica la contraseña correcta y rechaza otra", async () => {
    const hash = await hashPassword("carro-seguro-123");

    expect(hash).not.toContain("carro-seguro-123");
    await expect(verifyPassword("carro-seguro-123", hash)).resolves.toBe(true);
    await expect(verifyPassword("otra-contraseña", hash)).resolves.toBe(false);
  });

  it("rechaza hashes con formato inválido", async () => {
    await expect(verifyPassword("cualquiera", "hash-invalido")).resolves.toBe(
      false,
    );
  });
});
