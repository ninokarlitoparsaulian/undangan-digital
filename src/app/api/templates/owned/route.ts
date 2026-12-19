import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Belum login." }, { status: 401 });

  const purchases = await prisma.templatePurchase.findMany({
    where: { userId: user.id, status: "PAID", invitation: { is: null } },
    select: {
      id: true,
      template: { select: { id: true, name: true, category: true, previewImage: true } },
    },
    orderBy: { purchasedAt: "desc" },
  });

  return NextResponse.json({
    templates: purchases.map((purchase) => ({
      id: purchase.id,
      templateId: purchase.template.id,
      name: purchase.template.name,
      category: purchase.template.category,
      previewImage: purchase.template.previewImage,
    })),
  });
}
