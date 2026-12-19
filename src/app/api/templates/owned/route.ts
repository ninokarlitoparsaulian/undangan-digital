import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ACCESS_STATUSES } from "@/lib/order-status";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Belum login." }, { status: 401 });
  // Template yang aksesnya sudah aktif (pembayaran dikonfirmasi admin).
  const orders = await prisma.order.findMany({
    where: { userId: user.id, status: { in: ACCESS_STATUSES } },
    select: { template: { select: { id: true, name: true, category: true, previewImage: true } } },
    orderBy: { confirmedAt: "desc" },
    distinct: ["templateId"],
  });
  return NextResponse.json({ templates: orders.map(o => o.template) });
}
