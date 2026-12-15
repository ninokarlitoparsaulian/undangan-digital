import { notFound } from "next/navigation";
import Link from "next/link";
import { currentUser } from "@/lib/wedding/guard";
import { prisma } from "@/lib/prisma";
import { listMedia } from "@/lib/wedding/media";
import { activeCatalog } from "@/lib/wedding/music";
import { MediaUpload } from "@/components/wedding/media-upload";
import { InvitationForm } from "@/components/wedding/invitation-form";
import { ShareInvitation } from "@/components/wedding/share-invitation";
import { saveInvitationAction, publishFromForm } from "./actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ orderId: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
};

type Json = Record<string, unknown>;

// Flatten the stored invitation content into the form's field names.
function toValues(content: Json | undefined): Record<string, string> {
  if (!content) return {};
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  const family = (content.family ?? {}) as Json;
  const verse = (content.verse ?? {}) as Json;
  const gift = (content.gift ?? {}) as Json;
  const events = Array.isArray(content.events) ? (content.events as Json[]) : [];
  const ev = (prefix: string, e: Json | undefined) => ({
    [`${prefix}Title`]: s(e?.title), [`${prefix}Date`]: s(e?.date), [`${prefix}Time`]: s(e?.time),
    [`${prefix}Venue`]: s(e?.venue), [`${prefix}Address`]: s(e?.address), [`${prefix}MapsUrl`]: s(e?.mapsUrl),
  });
  return {
    bride: s(content.bride), groom: s(content.groom), story: s(content.story),
    welcome: s(content.welcome), prayer: s(content.prayer),
    verseText: s(verse.text), verseTranslation: s(verse.translation), verseSource: s(verse.source),
    coverPhoto: s(content.coverPhoto), bridePhoto: s(content.bridePhoto), groomPhoto: s(content.groomPhoto),
    brideFather: s(family.brideFather), brideMother: s(family.brideMother), brideChildOrder: s(family.brideChildOrder),
    groomFather: s(family.groomFather), groomMother: s(family.groomMother), groomChildOrder: s(family.groomChildOrder),
    ...ev("first", events[0]), ...ev("second", events[1]),
    bank: s(gift.bank), account: s(gift.account), holder: s(gift.holder),
  };
}

export default async function CustomerOrder({ params, searchParams }: Props) {
  const user = await currentUser("CUSTOMER");
  const [{ orderId }, query] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) notFound();

  const order = await prisma.wedOrder.findUnique({ where: { id: orderId }, include: { invitation: true } });
  if (!order || order.customerId !== user.id) notFound();

  const invitation = order.invitation;
  const status = invitation && invitation.status !== "ASSIGNED" ? invitation.status : order.status;
  const media = await listMedia(user.id, orderId);
  const tracks = status === "ASSIGNED" ? await activeCatalog() : [];
  const locked = status !== "ASSIGNED";
  const values = toValues(invitation?.content as Json | undefined);

  return (
    <>
      <p><Link href="/wedding/dashboard">← Kembali ke pesanan</Link></p>
      <h1>Undangan {order.themeId}</h1>
      {query.tersimpan === "live" && <p role="status">Undangan sudah LIVE.</p>}
      {query.error && <p role="alert" className="wed-error">Gagal menerbitkan: {query.error}</p>}
      {status === "LIVE" && invitation && <p>Status: LIVE · <Link href={`/w/${invitation.slug}`}>Buka undangan</Link></p>}
      {status === "EXPIRED" && <p>Status: kedaluwarsa.</p>}
      {status === "ASSIGNED" && <p><Link href={`/wedding/dashboard/${orderId}/review`}>Pratinjau dan terbitkan</Link></p>}
      {status === "LIVE" && invitation && (
        <p className="wed-actions">
          <ShareInvitation slug={invitation.slug} couple={`${String(values.bride ?? "")} & ${String(values.groom ?? "")}`} />{" "}
          <a className="wed-button" href={`/api/wedding/orders/${orderId}/invitation/responses/export`}>Unduh respons (XLSX)</a>
        </p>
      )}

      {!locked && (
        <section className="wed-card">
          <h2>Media</h2>
          <p>Foto maksimal 13 (5 MB, JPG/PNG/WebP). Video 1 (MP4, 50 MB).</p>
          <MediaUpload orderId={orderId} kindHint="Unggah foto atau video" />
          <ul>{media.map((m) => <li key={m.id}>{m.kind === "PHOTO" ? "Foto" : "Video"} · {m.id.slice(0, 8)} · {m.processed ? "siap" : "diproses"}</li>)}</ul>
        </section>
      )}

      <section className="wed-card">
        <InvitationForm
          action={saveInvitationAction.bind(null, orderId)}
          publishAction={publishFromForm.bind(null, orderId)}
          version={invitation?.version ?? 0}
          initialSlug={invitation?.slug ?? ""}
          values={values}
          media={media}
          tracks={tracks}
          musicId={invitation?.musicId ?? ""}
          locked={locked}
        />
      </section>
    </>
  );
}
