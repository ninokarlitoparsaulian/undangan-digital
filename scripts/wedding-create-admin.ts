// Creates or updates the wedding admin account. Run once per environment:
//   WED_ADMIN_EMAIL=... WED_ADMIN_PASSWORD=... npx tsx --env-file=.env scripts/wedding-create-admin.ts
// The password is read from the environment and never printed.
import { hash } from "@node-rs/argon2";
import { prisma } from "../src/lib/prisma";

async function main() {
  const email = (process.env.WED_ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.WED_ADMIN_PASSWORD ?? "";
  if (!email.includes("@")) throw new Error("WED_ADMIN_EMAIL is required");
  if (password.length < 15) throw new Error("WED_ADMIN_PASSWORD must be at least 15 characters");
  const passwordHash = await hash(password);
  const user = await prisma.wedUser.upsert({
    where: { email },
    update: { passwordHash, role: "ADMIN", mustChangePassword: false, deletedAt: null },
    create: { email, passwordHash, role: "ADMIN", mustChangePassword: false },
  });
  console.log(`admin ready: ${user.email}`);
}

main().finally(() => prisma.$disconnect());
