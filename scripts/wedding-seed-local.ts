// Local test seed for the wedding flow. Never run against production.
import { hash } from "@node-rs/argon2";
import { prisma } from "../src/lib/prisma";
import { assignOrder } from "../src/lib/wedding/orders";
import { saveDraft, publishInvitation } from "../src/lib/wedding/invitations";
import { randomUUID } from "node:crypto";

const ADMIN = { email: "admin@wedding.test", password: "Admin-Local-Password-123" };
const CUSTOMER = { email: "customer@wedding.test", password: "Customer-Local-Password-123" };

async function main() {
  const adminHash = await hash(ADMIN.password);
  const admin = await prisma.wedUser.upsert({
    where: { email: ADMIN.email }, update: {}, create: { email: ADMIN.email, passwordHash: adminHash, role: "ADMIN" },
  });
  const customerHash = await hash(CUSTOMER.password);
  const customer = await prisma.wedUser.upsert({
    where: { email: CUSTOMER.email }, update: {},
    create: { email: CUSTOMER.email, passwordHash: customerHash, role: "CUSTOMER", mustChangePassword: false },
  });
  await prisma.wedThemeAvailability.updateMany({ where: { themeId: { in: ["botanical", "ivory-studio", "postmark"] } }, data: { active: true } });

  const existing = await prisma.wedOrder.findFirst({ where: { customerId: customer.id, themeId: "botanical" } });
  const order = existing ?? await assignOrder(customer.id, "botanical");
  const invitation = await prisma.wedInvitation.findUnique({ where: { orderId: order.id } });
  if (!invitation) {
    const presentation = await prisma.wedThemePresentation.findUniqueOrThrow({ where: { themeId: "botanical" } });
    const slug = "demo-botanical-test";
    await prisma.wedInvitation.deleteMany({ where: { slug } });
    const customerCtx = { orderId: order.id, customerId: customer.id, authorization: "", requestId: randomUUID() };
    void customerCtx;
    await prisma.wedInvitation.create({
      data: { orderId: order.id, orderVersion: order.version, themeId: "botanical", slug, content: presentation.demoContent as never },
    });
    await publishInvitation(customer.id, order.id, 1, randomUUID());
  }
  console.log(JSON.stringify({ admin: admin.id, customer: customer.id, order: order.id, adminEmail: ADMIN.email, customerEmail: CUSTOMER.email }));
}

main().finally(() => prisma.$disconnect());
