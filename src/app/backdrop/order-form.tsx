"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";

type Props = {
  packages: { slug: string; name: string }[];
  eventTypes: string[];
  initialPackage: string;
  defaultName: string;
  prefill: { invitationId: string; date: string; location: string; eventType: string } | null;
  loggedIn: boolean;
};

export function BackdropOrderForm({ packages, eventTypes, initialPackage, defaultName, prefill, loggedIn }: Props) {
  const [packageSlug, setPackageSlug] = useState(initialPackage);
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [eventType, setEventType] = useState(prefill?.eventType || eventTypes[0]);
  const [eventDate, setEventDate] = useState(prefill?.date || "");
  const [location, setLocation] = useState(prefill?.location || "");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ code: string; whatsappUrl: string } | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch("/api/backdrop/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packageSlug, name, phone, eventType, eventDate, location, notes, website, invitationId: prefill?.invitationId }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal mengirim pesanan.");
      setDone({ code: data.order.code, whatsappUrl: data.whatsappUrl });
      window.open(data.whatsappUrl, "_blank", "noopener");
    } catch (err) { setError(err instanceof Error ? err.message : "Terjadi kesalahan."); } finally { setLoading(false); }
  }

  if (done) return <div className="dashboard-empty backdrop-done">
    <CheckCircle2 size={30}/>
    <h3>Pesanan terkirim</h3>
    <p>Kode pesananmu <strong>{done.code}</strong>. Lanjutkan ke WhatsApp Mumtaz Project untuk konfirmasi tanggal dan harga.</p>
    <a className="button button-dark" href={done.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={15}/> Lanjut ke WhatsApp</a>
    {loggedIn && <Link className="text-link" href="/dashboard">Lihat di dashboard</Link>}
  </div>;

  return <form className="invitation-form backdrop-form" onSubmit={submit}>
    {prefill && <div className="manage-notice">Tanggal dan lokasi diisi dari undanganmu. Ubah jika perlu.</div>}
    <div className="invitation-form-grid">
      <label className="wide-field">Paket<select value={packageSlug} onChange={e => setPackageSlug(e.target.value)}><option value="">Belum tahu / konsultasi dulu</option>{packages.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>
      <label>Nama<input required minLength={2} maxLength={80} value={name} onChange={e => setName(e.target.value)}/></label>
      <label>Nomor WhatsApp<input required inputMode="tel" maxLength={25} value={phone} onChange={e => setPhone(e.target.value)} placeholder="08xxxxxxxxxx"/></label>
      <label>Jenis acara<select value={eventType} onChange={e => setEventType(e.target.value)}>{eventTypes.map(t => <option key={t} value={t}>{t}</option>)}</select></label>
      <label>Tanggal acara<input type="date" required value={eventDate} onChange={e => setEventDate(e.target.value)}/></label>
      <label className="wide-field">Lokasi acara<input required minLength={5} maxLength={300} value={location} onChange={e => setLocation(e.target.value)} placeholder="Nama gedung / alamat rumah, kota"/></label>
      <label className="wide-field">Catatan (tema, warna, ukuran, nama di backdrop)<textarea rows={4} maxLength={1500} value={notes} onChange={e => setNotes(e.target.value)}/></label>
      <label className="hp-field" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)}/></label>
    </div>
    {error && <div className="auth-error">{error}</div>}
    <button className="button button-dark auth-submit" disabled={loading}><Send size={15}/> {loading ? "Mengirim..." : "Kirim pesanan"}</button>
    <small className="field-hint">Setelah dikirim, kamu diarahkan ke WhatsApp Mumtaz Project untuk konfirmasi ketersediaan dan harga. Belum ada pembayaran di tahap ini.</small>
  </form>;
}
