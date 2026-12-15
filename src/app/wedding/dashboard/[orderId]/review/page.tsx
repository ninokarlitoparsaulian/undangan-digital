import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/wedding/guard";
import { prisma } from "@/lib/prisma";
import { GuestBook } from "@/components/wedding/guestbook";
import { mediaMap } from "@/lib/wedding/media-map";
import { listMedia } from "@/lib/wedding/media";
import { activeCatalog } from "@/lib/wedding/music";
import { loadThemePresentation } from "@/lib/wedding/theme-presentation";
import { getTheme, renderTheme } from "@/themes";
import { publishAction } from "../actions";
import { previewRsvp, previewWish } from "./actions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ orderId: string }> };

export default async function ReviewInvitation({ params }: Props) {
  const user = await currentUser("CUSTOMER");
  const { orderId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) notFound();

  const order = await prisma.wedOrder.findUnique({ where: { id: orderId }, include: { invitation: true } });
  if (!order || order.customerId !== user.id) notFound();
  const current = order.invitation;
  const editor = `/wedding/dashboard/${orderId}`;
  if (!current || order.status !== "ASSIGNED" || current.status !== "ASSIGNED") redirect(editor);

  const theme = getTheme(order.themeId);
  const content = theme?.schema.safeParse(current.content);
  if (!theme || !content?.success) redirect(editor);

  const [assets, { labels }] = await Promise.all([listMedia(user.id, orderId), loadThemePresentation(order.themeId)]);
  const tracks = current.musicId ? await activeCatalog() : [];
  const musicReady = !current.musicId || tracks.some((track) => track.id === current.musicId);
  const ready = assets.every((item) => item.processed)
    && content.data.media.length === assets.length
    && content.data.media.every((item) => assets.some((asset) => asset.id === item.id && asset.kind === item.kind));

  const demoMedia = mediaMap(content.data, (id) => `/api/wedding/orders/${orderId}/media/${id}/download`);

  return (
    <>
      <p><Link href={editor}>← Kembali ke editor</Link></p>
      <h1>Review undangan {order.themeId}</h1>
      <p>Ini tampilan undangan sebelum diterbitkan. Ucapan dan RSVP di bawah hanya contoh dan tidak disimpan.</p>

      {await renderTheme(order.themeId, {
        content: content.data,
        labels,
        slug: "",
        guestName: labels.guestDefaultName,
        demoMedia,
        children: (
          <GuestBook
            slug=""
            guestName={labels.guestDefaultName}
            labels={labels}
            wishes={[]}
            attendance={{ attending: 0, declined: 0 }}
            wishAction={previewWish}
            rsvpAction={previewRsvp}
          />
        ),
      })}

      <section className="wed-card">
        <h2>Publikasi</h2>
        {ready && musicReady ? (
          <>
            <p>Pastikan seluruh data sudah benar. Setelah diterbitkan, konten, media, musik, dan alamat undangan tidak dapat diubah. Masa aktif satu bulan dimulai sejak publikasi.</p>
            <form action={publishAction.bind(null, orderId, current.version)}>
              <button type="submit" className="wed-button">Terbitkan undangan</button>
            </form>
          </>
        ) : (
          <p role="status">
            {!musicReady ? "Trek musik sudah tidak tersedia. Ganti pilihan musik di editor." : "Media berubah atau masih diproses. Kembali ke editor dan periksa ulang."}
          </p>
        )}
      </section>
    </>
  );
}
