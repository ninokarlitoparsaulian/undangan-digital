import { notFound } from "next/navigation";
import { GuestBook } from "@/components/wedding/guestbook";
import { ApiError } from "@/lib/wedding/http";
import { publicGuestbook, readPublicInvitation } from "@/lib/wedding/invitations";
import { normalizeGuestName } from "@/lib/wedding/guest-name";
import { loadThemePresentation } from "@/lib/wedding/theme-presentation";
import { getTheme, renderTheme } from "@/themes";
import { mediaMap } from "@/lib/wedding/media-map";
import { sendRsvp, sendWish } from "./actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LiveInvitation({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) notFound();

  let invitation;
  let guestbook;
  try {
    [invitation, guestbook] = await Promise.all([readPublicInvitation(slug), publicGuestbook(slug, 0, 20)]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    if (error instanceof ApiError && error.status === 410) {
      return <main className="wed-expired"><h1>Undangan Kedaluwarsa</h1></main>;
    }
    throw error;
  }

  const theme = getTheme(invitation.themeId);
  const content = theme?.schema.safeParse(invitation.content);
  if (!theme || !content?.success) throw new Error("Undangan tidak dapat dirender.");

  const { labels } = await loadThemePresentation(invitation.themeId);
  const to = Array.isArray(query.to) ? query.to[0] : query.to;
  const guestName = normalizeGuestName(to ?? "") || labels.guestDefaultName;
  const musicSrc = invitation.musicId ? `/api/wedding/music/${invitation.musicId}/play` : undefined;

  return renderTheme(invitation.themeId, {
    content: content.data,
    labels,
    slug,
    guestName,
    initiallyOpen: query.halaman !== undefined,
    musicSrc,
    demoMedia: mediaMap(content.data, (id) => `/api/wedding/invitations/${slug}/media/${id}`),
    children: (
      <GuestBook
        slug={slug}
        guestName={guestName}
        labels={labels}
        wishes={guestbook.wishes.map((w) => ({ ...w, createdAt: new Date(w.createdAt) }))}
        attendance={guestbook.attendance}
        wishAction={sendWish.bind(null, slug)}
        rsvpAction={sendRsvp.bind(null, slug)}
      />
    ),
  });
}
