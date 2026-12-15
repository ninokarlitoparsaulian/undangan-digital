import { expect, test } from "@playwright/test";

test("storefront lists active themes with WhatsApp order links", async ({ page }) => {
  await page.goto("/wedding", { timeout: 90_000 });
  await expect(page.getByRole("heading", { name: "Undangan digital pernikahan" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Botanical" })).toBeVisible();
  const link = page.getByRole("link", { name: "Pesan via WhatsApp" }).first();
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  await expect(page.getByRole("link", { name: "Lihat contoh" }).first()).toHaveAttribute("href", /\/w\/demo-/);
});
