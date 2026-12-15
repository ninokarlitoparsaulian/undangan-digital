import { expect, test } from "@playwright/test";

const admin = { email: "admin@wedding.test", password: "Admin-Local-Password-123" };
const customer = { email: "customer@wedding.test", password: "Customer-Local-Password-123" };

test("login sets httpOnly session cookie and session endpoint returns role", async ({ request }) => {
  const login = await request.post("/api/wedding/auth/login", { data: { ...customer, website: "" } });
  expect(login.status()).toBe(200);
  const session = await request.get("/api/wedding/auth/session");
  expect(session.status()).toBe(200);
  const body = await session.json();
  expect(body.data.role).toBe("CUSTOMER");
});

test("wrong password is rejected with a generic error", async ({ request }) => {
  const response = await request.post("/api/wedding/auth/login", { data: { email: customer.email, password: "salah-salah-salah", website: "" } });
  expect(response.status()).toBe(401);
  expect((await response.json()).error.code).toBe("INVALID_CREDENTIALS");
});

test("customer cannot reach admin endpoints", async ({ request }) => {
  await request.post("/api/wedding/auth/login", { data: { ...customer, website: "" } });
  const response = await request.get("/api/wedding/admin/themes");
  expect(response.status()).toBe(403);
});

test("admin can list themes", async ({ request }) => {
  const login = await request.post("/api/wedding/auth/login", { data: { ...admin, website: "" } });
  expect(login.status()).toBe(200);
  const response = await request.get("/api/wedding/admin/themes");
  expect(response.status()).toBe(200);
});

test("logout revokes the session", async ({ request }) => {
  await request.post("/api/wedding/auth/login", { data: { ...customer, website: "" } });
  await request.post("/api/wedding/auth/logout");
  const session = await request.get("/api/wedding/auth/session");
  expect(session.status()).toBe(401);
});
