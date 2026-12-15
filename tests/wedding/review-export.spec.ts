import { expect, test } from "@playwright/test";

const customer = { email: "customer@wedding.test", password: "Customer-Local-Password-123" };

test("customer downloads a valid XLSX of responses for a live invitation", async ({ request }) => {
  const login = await request.post("/api/wedding/auth/login", { data: { ...customer, website: "" } });
  expect(login.status()).toBe(200);
  const list = await request.get("/api/wedding/orders");
  const body = await list.json();
  const orders = body.data as Array<{ id: string; themeId: string }>;
  const order = orders.find((o) => o.themeId === "botanical");
  expect(order).toBeTruthy();

  const file = await request.get(`/api/wedding/orders/${order!.id}/invitation/responses/export`);
  expect(file.status()).toBe(200);
  expect(file.headers()["content-type"]).toContain("spreadsheetml");
  expect(file.headers()["content-disposition"]).toContain("respons-undangan.xlsx");
  const bytes = await file.body();
  // XLSX is a ZIP archive: starts with "PK".
  expect(bytes.subarray(0, 2).toString()).toBe("PK");
});

test("public media route rejects unknown media", async ({ request }) => {
  const response = await request.get("/api/wedding/invitations/demo-botanical/media/00000000-0000-4000-8000-000000000000", { maxRedirects: 0 });
  expect(response.status()).toBe(404);
  expect((await response.json()).error.code).toBe("MEDIA_NOT_FOUND");
});
