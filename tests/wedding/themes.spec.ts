import { expect, test } from "@playwright/test";

const themes = ["botanical", "nocturne", "velvet-rose", "puspa-jawa", "ivory-studio", "azura", "postmark", "minangkala", "singgasana-minang", "surat-cinta-klasik"];

for (const theme of themes) {
  test(`theme ${theme} renders a published invitation`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto(`/w/demo-${theme}`, { timeout: 90_000 });
    expect(response?.status()).toBe(200);
    const opener = page.getByRole("button", { name: "Buka Undangan" });
    if (await opener.isVisible().catch(() => false)) await opener.click();
    await expect(page.locator("#ucapan")).toBeAttached({ timeout: 30_000 });
    await expect(page.getByText("Tema belum tersedia")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
