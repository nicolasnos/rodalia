import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AppNav } from "./app-nav";

vi.mock("next/navigation", () => ({
  usePathname: () => "/cuenta",
}));

describe("AppNav", () => {
  it("muestra las opciones Perfil y Vehículos en venta", () => {
    render(<AppNav />);

    expect(screen.getByRole("link", { name: "Perfil" })).toHaveAttribute(
      "href",
      "/cuenta",
    );
    expect(
      screen.getByRole("link", { name: "Vehículos en venta" }),
    ).toHaveAttribute("href", "/vehiculos");
    expect(screen.getByRole("link", { name: "Perfil" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
