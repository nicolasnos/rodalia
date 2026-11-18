import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("Home", () => {
  it("muestra la tarjeta disponible y la vendida", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: /mazda 3 touring 2019/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /renault duster 2017/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /escribir por whatsapp/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /ya no está disponible/i }),
    ).toBeDisabled();
  });
});
