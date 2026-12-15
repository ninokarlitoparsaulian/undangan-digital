import { expect, test, type Page } from "@playwright/test";

const admin = { email: "admin@wedding.test", password: "Admin-Local-Password-123" };

async function login(page: Page, path: string, email: string, password: string) {
  await page.goto(path);
  await page.locator("input[name=email]").fill(email);
  await page.locator("input[name=password]").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
}

test("admin provisions a customer, customer changes password and saves a draft", async ({ page }) => {
  const stamp = Date.now();
  const email = `editor-${stamp}@wedding.test`;

  // 1. Admin creates a customer and assigns the botanical theme.
  await login(page, "/wedding/admin/masuk", admin.email, admin.password);
  await expect(page).toHaveURL(/\/wedding\/admin$/);

  await page.locator("input[name=email]").last().fill(email);
  await page.getByRole("button", { name: "Buat akun" }).click();
  const temp = (await page.locator("code").first().innerText()).trim();
  expect(temp.length).toBeGreaterThan(20);

  await page.locator("select[name=customerId]").selectOption({ label: email });
  await page.locator("select[name=themeId]").selectOption("botanical");
  await page.getByRole("button", { name: "Tetapkan" }).click();
  await expect(page.getByRole("cell", { name: email })).toBeVisible();

  // 2. Customer signs in with the temporary password and must change it first.
  await page.getByRole("button", { name: "Keluar" }).click();
  await login(page, "/wedding/masuk", email, temp);
  await expect(page).toHaveURL(/ganti-sandi/);
  const fresh = `Kata-Sandi-Baru-${stamp}`;
  await page.locator("input[name=current]").fill(temp);
  await page.locator("input[name=password]").fill(fresh);
  await page.locator("input[name=confirmation]").fill(fresh);
  await page.getByRole("button", { name: "Simpan" }).click();
  await expect(page).toHaveURL(/\/wedding\/dashboard$/);

  // 3. The assigned order is listed and its editor opens.
  await page.getByRole("link", { name: "Buka" }).first().click();
  await expect(page).toHaveURL(/\/wedding\/dashboard\/[0-9a-f-]{36}$/, { timeout: 60_000 });
  await expect(page.locator("input[name=bride]")).toBeVisible({ timeout: 60_000 });
  await page.locator("input[name=bride]").fill("Sari");
  await page.locator("input[name=groom]").fill("Budi");
  await page.locator("input[name=slug]").fill(`pasangan-${stamp}`);
  await page.locator("textarea[name=story]").fill("Kisah kami dimulai dari sebuah pertemuan sederhana.");
  await page.getByRole("button", { name: "Simpan draf" }).click();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("input[name=bride]")).toHaveValue("Sari");

  // 4. Review is only available once the content is complete; an incomplete draft goes back to the editor.
  await page.getByRole("link", { name: "Pratinjau dan terbitkan" }).click();
  await expect(page).toHaveURL(/\/wedding\/dashboard\/[0-9a-f-]{36}$/, { timeout: 60_000 });
});
