import { expect, test } from "@playwright/test";

const slug = "demo-botanical-test";

// The invitation is covered until the guest opens it (theme behaviour, not a bug).
async function openInvitation(page: import("@playwright/test").Page) {
  const opener = page.getByRole("button", { name: "Buka Undangan" });
  if (await opener.isVisible().catch(() => false)) await opener.click();
}

test("public invitation renders with theme labels and guestbook", async ({ page }) => {
  await page.goto(`/w/${slug}`);
  await openInvitation(page);
  await expect(page.getByRole("heading", { name: "Selamat Datang" })).toBeVisible();
  await expect(page.locator("#ucapan")).toBeVisible();
});

test("unknown slug returns 404", async ({ request }) => {
  const response = await request.get("/w/tidak-ada-undangan-xyz");
  expect(response.status()).toBe(404);
});

test("guest submits RSVP and attendance count updates", async ({ page }) => {
  await page.goto(`/w/${slug}?to=Budi`);
  await openInvitation(page);
  const section = page.locator("#ucapan");
  const before = await section.locator("p").first().innerText();
  const attendingBefore = Number(before.match(/Hadir\D*(\d+)/i)?.[1] ?? 0);

  const rsvp = section.locator("form").first();
  await rsvp.getByLabel(/Nama tamu|Nama/i).first().fill("Budi Santoso");
  await rsvp.locator("select[name=attendance]").selectOption("HADIR");
  await rsvp.locator("input[name=guestCount]").fill("2");
  await rsvp.getByRole("button").click();

  // Server action completes asynchronously; poll until the count reflects the RSVP.
  await expect.poll(async () => {
    const text = await page.locator("#ucapan p").first().innerText();
    return Number(text.match(/Hadir\D*(\d+)/i)?.[1] ?? 0);
  }, { timeout: 15_000 }).toBe(attendingBefore + 2);
});

test("guest posts a wish that appears in the list", async ({ page }) => {
  await page.goto(`/w/${slug}?to=Sari`);
  await openInvitation(page);
  const form = page.locator("#ucapan form").nth(1);
  await form.locator("textarea[name=message]").fill("Selamat menempuh hidup baru!");
  await form.getByRole("button").click();
  await expect(page.locator("#ucapan")).toContainText("Selamat menempuh hidup baru!", { timeout: 15_000 });
});

test("honeypot field filled by a bot is rejected", async ({ request }) => {
  const response = await request.post(`/api/wedding/invitations/${slug}/wishes`, {
    data: { name: "Bot", message: "spam", website: "http://spam.example" },
  });
  expect(response.status()).toBe(400);
});
