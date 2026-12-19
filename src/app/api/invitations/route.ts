import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clean, readEventData, validateEventData } from "@/lib/invitation";
import { Prisma } from "@prisma/client";

export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Data undangan tidak valid." }, { status: 400 });

  const data = body as Record<string, unknown>;
  const purchaseId = clean(data.purchaseId, 80);
  const eventData = readEventData(data);
  if (!purchaseId) return NextResponse.json({ error: "Pilih pembelian template terlebih dahulu." }, { status: 400 });
  const problem = validateEventData(eventData);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  const { partnerOne, partnerTwo } = eventData;
  const slugBase = `${partnerOne}-dan-${partnerTwo}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const slug = `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;
  const title = `${partnerOne} & ${partnerTwo}`;

  try {
    const invitation = await prisma.$transaction(async (tx) => {
      const purchase = await tx.templatePurchase.findFirst({
        where: {
          id: purchaseId,
          userId: user.id,
          status: "PAID",
          invitation: { is: null },
        },
        select: { id: true, templateId: true },
      });
      if (!purchase) return null;

      return tx.invitation.create({
        data: {
          ownerId: user.id,
          templateId: purchase.templateId,
          purchaseId: purchase.id,
          slug,
          title,
          eventData,
        },
        select: { id: true, slug: true, title: true },
      });
    });

    if (!invitation) {
      return NextResponse.json({ error: "Pembelian tidak ditemukan, belum lunas, atau sudah digunakan." }, { status: 403 });
    }
    return NextResponse.json({ invitation }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Hak akses pembelian ini sudah digunakan untuk membuat undangan." }, { status: 409 });
    }
    throw error;
  }
}
