import Link from "next/link";
import { CalendarDays, Clock3, Heart, MapPin, Music2 } from "lucide-react";

export default async function InvitationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const names = slug.split("-dan-").map(s => s.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase()));
  const first = names[0] || "Alana";
  const second = names[1] || "Raka";
  return <main className="public-invitation">
    <div className="invite-cover">
      <span className="invite-kicker">THE WEDDING CELEBRATION OF</span>
      <h1>{first} <i>&</i> {second}</h1>
      <span className="invite-date">18 . 08 . 2027</span>
      <p>Kepada Yth. Bapak/Ibu/Saudara/i</p>
      <span className="guest-placeholder">Nama Tamu</span>
      <a href="#detail-acara" className="button button-light">Buka undangan <Heart size={15}/></a>
    </div>
    <section className="invite-intro"><span className="eyebrow">A NEW CHAPTER BEGINS</span><h2>Dengan penuh rasa syukur,<br/>kami mengundang Anda.</h2><p>Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu pada hari istimewa kami.</p><div className="invite-couple"><div><strong>{first}</strong><small>Putri dari keluarga mempelai</small></div><span>&</span><div><strong>{second}</strong><small>Putra dari keluarga mempelai</small></div></div></section>
    <section className="invite-event" id="detail-acara"><span className="eyebrow">SAVE THE DATE</span><h2>Hari bahagia kami</h2><div className="event-grid"><article><CalendarDays/><span>AKAD NIKAH</span><strong>Rabu, 18 Agustus 2027</strong><small>08.00 – 10.00 WIB</small></article><article><Clock3/><span>RESEPSI</span><strong>Rabu, 18 Agustus 2027</strong><small>11.00 – 14.00 WIB</small></article><article><MapPin/><span>LOKASI</span><strong>Grand Ballroom</strong><small>Jakarta, Indonesia</small></article></div><a className="button button-dark" href="https://maps.google.com" target="_blank" rel="noreferrer">Lihat lokasi <MapPin size={15}/></a></section>
    <section className="invite-rsvp"><Heart/><h2>Merupakan kebahagiaan<br/>bagi kami atas kehadiran Anda.</h2><p>Mohon konfirmasi kehadiran melalui keluarga mempelai.</p><a className="button button-dark" href="https://wa.me/" target="_blank" rel="noreferrer">Konfirmasi via WhatsApp</a></section>
    <footer className="invite-footer"><Music2 size={16}/><span>Made with love · TemuHari</span><Link href="/">Buat undanganmu</Link></footer>
  </main>;
}
