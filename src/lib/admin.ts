import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Mengecek role admin langsung di database, sehingga admin yang diturunkan langsung kehilangan akses.
export async function getAdminUser(): Promise<{ id: string; name: string } | null> {
  const session = await getSession();
  if (!session) return null;
  return prisma.user.findFirst({ where: { id: session.id, role: "ADMIN" }, select: { id: true, name: true } });
}
