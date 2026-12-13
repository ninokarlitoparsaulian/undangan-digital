import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findOwnedInvitation } from "@/lib/invitation";

type Params = { params: Promise<{ id: string; guestId: string }> };

export async function DELETE(_request: NextRequest, { params }: Params) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  const { id, guestId } = await params;
  const invitation = await findOwnedInvitation(id, user.id);
  if (!invitation) return NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 });
  const result = await prisma.guest.deleteMany({ where: { id: guestId, invitationId: invitation.id } });
  if (result.count === 0) return NextResponse.json({ error: "Tamu tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
