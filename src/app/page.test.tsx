import { redirect } from "next/navigation";
import { describe, expect, it, vi } from "vitest";

import Home from "./page";

const { getCurrentSellerMock } = vi.hoisted(() => ({
  getCurrentSellerMock: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getCurrentSeller: getCurrentSellerMock,
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

describe("Home", () => {
  it("envía al login cuando no hay una sesión válida", async () => {
    getCurrentSellerMock.mockResolvedValueOnce(null);

    await Home();

    expect(redirect).toHaveBeenCalledWith("/entrar");
  });

  it("envía al perfil cuando hay una sesión válida", async () => {
    getCurrentSellerMock.mockResolvedValueOnce({ seller: {} });

    await Home();

    expect(redirect).toHaveBeenCalledWith("/cuenta");
  });
});
