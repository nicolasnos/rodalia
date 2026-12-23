import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import VehiclesPage from "./page";

describe("VehiclesPage", () => {
  it("muestra únicamente las publicaciones activas", () => {
    render(<VehiclesPage />);

    expect(
      screen.getByRole("heading", { name: /vehículos en venta/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /mazda 3 touring 2019/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /renault duster 2017/i }),
    ).not.toBeInTheDocument();
  });
});
