import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getSession();
  if (!session) return null;
  const admin = await prisma.user.findFirst({
    where: { id: session.id, role: "ADMIN" },
    select: { id: true },
  });
  return admin;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 403 });

  const orders = await prisma.templatePurchase.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    include: {
      user: { select: { name: true, email: true } },
      template: { select: { name: true, slug: true } },
      invitation: { select: { id: true, slug: true } },
      payment: { select: { id: true, status: true } },
    },
  });
  return NextResponse.json({ orders });
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });

  const data = body as Record<string, unknown>;
  const orderId = typeof data.orderId === "string" ? data.orderId.trim() : "";
  const status = data.status;
  if (!orderId || (status !== "WAITING_VERIFICATION" && status !== "PAID" && status !== "REJECTED" && status !== "CANCELLED")) {
    return NextResponse.json({ error: "ID pesanan atau status tidak valid." }, { status: 400 });
  }

  const existing = await prisma.templatePurchase.findUnique({
    where: { id: orderId },
    select: { id: true, status: true },
  });
  if (!existing) return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  if (existing.status === "PAID" && status !== "PAID") {
    return NextResponse.json({ error: "Pesanan yang sudah lunas tidak dapat dibatalkan dari halaman ini." }, { status: 409 });
  }

  const now = new Date();
  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.templatePurchase.update({
      where: { id: orderId },
      data: { status, purchasedAt: status === "PAID" ? now : null },
      select: { id: true, status: true, purchasedAt: true },
    });
    await tx.payment.updateMany({
      where: { purchaseId: orderId },
      data: {
        status: status === "PAID" ? "PAID" : status === "REJECTED" ? "REJECTED" : status === "CANCELLED" ? "CANCELLED" : "PENDING",
        paidAt: status === "PAID" ? now : null,
      },
    });
    return updated;
  });
  return NextResponse.json({ order });
}
