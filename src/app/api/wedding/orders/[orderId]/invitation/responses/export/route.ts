import { z } from "zod";
import { requireRole } from "@/lib/wedding/auth";
import { route } from "@/lib/wedding/http";
import { prisma } from "@/lib/prisma";
import { readOwnedInvitation, responses } from "@/lib/wedding/invitations";
import { buildResponseWorkbook } from "@/lib/wedding/response-workbook";

export const runtime = "nodejs";

type Context = { params: Promise<{ orderId: string }> };

export const GET = route(async (_request: Request, context: Context) => {
  const user = await requireRole("CUSTOMER");
  const orderId = z.uuid().parse((await context.params).orderId);
  const invitation = await readOwnedInvitation(user.id, orderId);
  const presentation = await prisma.wedThemePresentation.findUnique({ where: { themeId: invitation.themeId }, select: { name: true } });
  const content = (invitation.content ?? {}) as { bride?: string; groom?: string };
  const data = await responses(user.id, orderId, 0, 5000);
  const workbook = buildResponseWorkbook(
    {
      couple: `${content.bride ?? ""} & ${content.groom ?? ""}`,
      themeName: presentation?.name ?? invitation.themeId,
      publishedAt: invitation.publishedAt?.toISOString() ?? null,
      expiredAt: invitation.expiredAt?.toISOString() ?? null,
    },
    {
      rsvps: data.rsvps.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() })),
      wishes: data.wishes.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() })),
    },
  );
  return new Response(new Uint8Array(workbook), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="respons-undangan.xlsx"',
      "Cache-Control": "no-store",
    },
  });
});
