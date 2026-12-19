import { NextRequest, NextResponse } from "next/server";
import { OrderStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { clean } from "@/lib/invitation";
import { getAdminUser } from "@/lib/admin";

const statuses = new Set<string>(Object.values(OrderStatus));

/**
 * Hanya admin (dicek ulang di database). Mengubah status, catatan, dan data pembayaran.
 * Menandai PAID mencatat admin yang mengonfirmasi dan waktu konfirmasi.
 */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

  const { id } = await params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  const current = await prisma.order.findUnique({
    where: { id },
    select: { status: true, paymentMethod: true },
  });
  if (!current) return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });

  let nextStatus: OrderStatus = current.status;
  if (data.status !== undefined) {
    if (typeof data.status !== "string" || !statuses.has(data.status)) {
      return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
    }
    nextStatus = data.status as OrderStatus;
  }
  const statusChanged = nextStatus !== current.status;
  const paymentMethod = data.paymentMethod !== undefined ? clean(data.paymentMethod, 80) || null : current.paymentMethod;

  if (nextStatus === OrderStatus.PAID && current.status !== OrderStatus.PAID && !paymentMethod) {
    return NextResponse.json({ error: "Isi metode pembayaran sebelum menandai sudah dibayar." }, { status: 400 });
  }

  const update: Prisma.OrderUpdateInput = {};
  if (statusChanged) update.status = nextStatus;
  if (data.paymentMethod !== undefined) update.paymentMethod = paymentMethod;
  if (data.paymentReference !== undefined) update.paymentReference = clean(data.paymentReference, 120) || null;
  if (data.paymentNotes !== undefined) update.paymentNotes = clean(data.paymentNotes, 1000) || null;
  if (data.adminNotes !== undefined) update.adminNotes = clean(data.adminNotes, 2000) || null;
  if (statusChanged && nextStatus === OrderStatus.PAID) {
    update.confirmedBy = { connect: { id: admin.id } };
    update.confirmedAt = new Date();
  }
  if (Object.keys(update).length === 0) return NextResponse.json({ error: "Tidak ada perubahan." }, { status: 400 });

  const operations: Prisma.PrismaPromise<unknown>[] = [prisma.order.update({ where: { id }, data: update })];
  if (statusChanged) {
    operations.push(prisma.orderStatusHistory.create({
      data: {
        orderId: id,
        oldStatus: current.status,
        newStatus: nextStatus,
        changedById: admin.id,
        notes: clean(data.historyNote, 500) || null,
      },
    }));
  }
  await prisma.$transaction(operations);
  return NextResponse.json({ ok: true, status: nextStatus });
}
