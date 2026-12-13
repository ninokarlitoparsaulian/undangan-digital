import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findOwnedInvitation } from "@/lib/invitation";

type Params = { params: Promise<{ id: string; entryId: string }> };

async function authorize(params: Params["params"]) {
  const user = await getSession();
  if (!user) return { error: NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 }) };
  const { id, entryId } = await params;
  const invitation = await findOwnedInvitation(id, user.id);
  if (!invitation) return { error: NextResponse.json({ error: "Undangan tidak ditemukan." }, { status: 404 }) };
  return { invitationId: invitation.id, entryId };
}

/** Approve or hide a guestbook message. Body: { isApproved: boolean } */
export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorize(params);
  if ("error" in auth) return auth.error;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  const isApproved = body && typeof body === "object" ? (body as Record<string, unknown>).isApproved : undefined;
  if (typeof isApproved !== "boolean") return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
  const result = await prisma.guestbook.updateMany({ where: { id: auth.entryId, invitationId: auth.invitationId }, data: { isApproved } });
  if (result.count === 0) return NextResponse.json({ error: "Ucapan tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await authorize(params);
  if ("error" in auth) return auth.error;
  const result = await prisma.guestbook.deleteMany({ where: { id: auth.entryId, invitationId: auth.invitationId } });
  if (result.count === 0) return NextResponse.json({ error: "Ucapan tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
