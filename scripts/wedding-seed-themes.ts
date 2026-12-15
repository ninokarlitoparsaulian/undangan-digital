// Local-only: one published demo invitation per theme, for render checks. Never run against production.
import { hash } from "@node-rs/argon2";
import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { assignOrder } from "../src/lib/wedding/orders";
import { publishInvitation } from "../src/lib/wedding/invitations";

const THEMES = ["botanical", "nocturne", "velvet-rose", "puspa-jawa", "ivory-studio", "azura", "postmark", "minangkala", "singgasana-minang", "surat-cinta-klasik"];
const PASSWORD = "Customer-Local-Password-123";

async function main() {
  const passwordHash = await hash(PASSWORD);
  for (const themeId of THEMES) {
    const email = `demo-${themeId}@wedding.test`;
    const user = await prisma.wedUser.upsert({
      where: { email }, update: {},
      create: { email, passwordHash, role: "CUSTOMER", mustChangePassword: false },
    });
    await prisma.wedThemeAvailability.update({ where: { themeId }, data: { active: true } });
    const order = (await prisma.wedOrder.findFirst({ where: { customerId: user.id, themeId } })) ?? (await assignOrder(user.id, themeId));
    if (await prisma.wedInvitation.findUnique({ where: { orderId: order.id } })) continue;
    const presentation = await prisma.wedThemePresentation.findUniqueOrThrow({ where: { themeId } });
    await prisma.wedInvitation.create({
      data: { orderId: order.id, orderVersion: order.version, themeId, slug: `demo-${themeId}`, content: presentation.demoContent as never },
    });
    await publishInvitation(user.id, order.id, 1, randomUUID());
    console.log("published", themeId);
  }
}

main().finally(() => prisma.$disconnect());
