import Link from "next/link";
import { listActiveThemes, formatRupiah, whatsappLink } from "@/lib/wedding/storefront";

export const dynamic = "force-dynamic";

export const metadata = { title: "Undangan Digital Pernikahan" };

export default async function WeddingStorefront() {
  const themes = await listActiveThemes();
  return (
    <>
      <section className="wed-card">
        <h1>Undangan digital pernikahan</h1>
        <p>Pilih tema, lalu pesan langsung lewat WhatsApp. Tim kami akan membantu menyiapkan undangan Anda.</p>
        <p><a className="wed-button" href={whatsappLink()}>Tanya via WhatsApp</a></p>
      </section>

      <section>
        <h2>Pilihan tema</h2>
        {themes.length === 0 ? <p>Belum ada tema yang tersedia.</p> : (
          <div className="wed-grid">
            {themes.map((t) => (
              <article key={t.themeId} className="wed-card">
                <p className="wed-muted">{t.category}</p>
                <h3>{t.name}</h3>
                <p>{t.description}</p>
                <p>
                  {t.originalPrice > t.price && <s className="wed-muted">{formatRupiah(t.originalPrice)}</s>}{" "}
                  <strong>{formatRupiah(t.price)}</strong>
                </p>
                <p>
                  <Link href={`/w/demo-${t.themeId}`}>Lihat contoh</Link>{" · "}
                  <a href={whatsappLink(t.name)}>Pesan via WhatsApp</a>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
