import { expect, test } from "@playwright/test";

test("muestra tarjetas de vehículo disponible y vendido", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /mazda 3 touring 2019/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /renault duster 2017/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /escribir por whatsapp/i }),
  ).toBeVisible();
});
