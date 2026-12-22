import { expect, test } from "@playwright/test";

test("envía al login cuando no hay sesión", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /entra a rodalia/i }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/entrar$/);
});
