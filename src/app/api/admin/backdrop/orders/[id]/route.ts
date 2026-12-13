import { NextRequest, NextResponse } from "next/server";
import { BackdropOrderStatus } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clean } from "@/lib/invitation";

const statuses = new Set<string>(Object.values(BackdropOrderStatus));

/** Admin only: update order status / internal note. Body: { status?, adminNote? } */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Silakan login." }, { status: 401 });
  // Re-check the role in the database so a demoted admin loses access immediately.
  const admin = await prisma.user.findFirst({ where: { id: session.id, role: "ADMIN" }, select: { id: true } });
  if (!admin) return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });

  const { id } = await params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const update: { status?: BackdropOrderStatus; adminNote?: string | null } = {};
  if (data.status !== undefined) {
    if (typeof data.status !== "string" || !statuses.has(data.status)) return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
    update.status = data.status as BackdropOrderStatus;
  }
  if (data.adminNote !== undefined) update.adminNote = clean(data.adminNote, 1500) || null;
  if (Object.keys(update).length === 0) return NextResponse.json({ error: "Tidak ada perubahan." }, { status: 400 });

  const result = await prisma.backdropOrder.updateMany({ where: { id }, data: update });
  if (result.count === 0) return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
