import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readEventData } from "@/lib/invitation";
import { InvitationManager } from "./invitation-manager";

export const dynamic = "force-dynamic";

export default async function ManageInvitationPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) redirect("/masuk");
  const { id } = await params;

  const invitation = await prisma.invitation.findFirst({
    where: { id, ownerId: user.id },
    include: {
      template: { select: { name: true } },
      guests: {
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, phone: true, token: true, rsvp: { select: { status: true, partySize: true, message: true } } },
      },
    },
  });
  if (!invitation) notFound();

  const guestbook = await prisma.guestbook.findMany({
    where: { invitationId: invitation.id },
    orderBy: { createdAt: "desc" },
    take: 300,
    select: { id: true, guestName: true, message: true, isApproved: true, createdAt: true },
  });

  return (
    <InvitationManager
      invitation={{
        id: invitation.id,
        slug: invitation.slug,
        title: invitation.title,
        isPublished: invitation.isPublished,
        templateName: invitation.template.name,
        eventData: readEventData(invitation.eventData),
      }}
      initialGuests={invitation.guests}
      initialGuestbook={guestbook.map(g => ({ ...g, createdAt: g.createdAt.toISOString() }))}
    />
  );
}
