import { NextRequest, NextResponse } from "next/server";
import { RSVPStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const allowedStatuses = new Set<string>(Object.values(RSVPStatus));

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body request harus berupa JSON yang valid." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Data RSVP tidak valid." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const token = typeof data.token === "string" ? data.token.trim() : "";
  const status = typeof data.status === "string" ? data.status : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  const partySize = typeof data.partySize === "number" ? data.partySize : 1;

  if (!token || token.length > 100) {
    return NextResponse.json({ error: "Token tamu wajib diisi." }, { status: 400 });
  }
  if (!allowedStatuses.has(status)) {
    return NextResponse.json({ error: "Status kehadiran tidak valid." }, { status: 400 });
  }
  if (!Number.isInteger(partySize) || partySize < 1 || partySize > 10) {
    return NextResponse.json({ error: "Jumlah kehadiran harus antara 1 sampai 10." }, { status: 400 });
  }
  if (message.length > 1000) {
    return NextResponse.json({ error: "Pesan maksimal 1.000 karakter." }, { status: 400 });
  }

  const guest = await prisma.guest.findUnique({ where: { token }, select: { id: true, invitation: { select: { isPublished: true } } } });
  if (!guest || !guest.invitation.isPublished) {
    return NextResponse.json({ error: "Tautan tamu tidak ditemukan atau sudah tidak berlaku." }, { status: 404 });
  }

  const rsvp = await prisma.rsvp.upsert({
    where: { guestId: guest.id },
    create: { guestId: guest.id, status: status as RSVPStatus, message: message || null, partySize },
    update: { status: status as RSVPStatus, message: message || null, partySize },
    select: { status: true, message: true, partySize: true, updatedAt: true },
  });

  return NextResponse.json({ message: "Konfirmasi kehadiran berhasil disimpan.", rsvp });
}
