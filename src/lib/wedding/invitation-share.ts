import { normalizeGuestName } from './guest-name';

export function buildInvitationShare(origin: string, slug: string, couple: string, name: string) {
  const guest = normalizeGuestName(name);
  if (!guest) return null;
  const invitation = new URL('/' + encodeURIComponent(slug), origin);
  invitation.searchParams.set('to', guest);
  const message = `Yth. ${guest},\n\nDengan hormat, kami mengundang Anda untuk menghadiri acara pernikahan kami, ${couple}.\n\nInformasi acara dan konfirmasi kehadiran dapat dilihat melalui tautan berikut:\n${invitation.toString()}\n\nTerima kasih atas doa dan kehadiran Anda.`;
  const whatsapp = new URL('https://wa.me/');
  whatsapp.searchParams.set('text', message);
  return { message, href: whatsapp.toString() };
}
