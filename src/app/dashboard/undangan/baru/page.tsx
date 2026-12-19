"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart } from "lucide-react";

type Template = { id: string; templateId: string; name: string; category: string; previewImage: string };

export default function NewInvitationPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [purchaseId, setPurchaseId] = useState("");
  const [partnerOne, setPartnerOne] = useState("");
  const [partnerTwo, setPartnerTwo] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("10:00");
  const [venue, setVenue] = useState("");
  const [address, setAddress] = useState("");
  const [story, setStory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/templates/owned")
      .then(async (response) => {
        if (response.status === 401) { router.replace("/masuk"); return; }
        const data = await response.json();
        setTemplates(data.templates || []);
        if (data.templates?.[0]) setPurchaseId(data.templates[0].id);
      })
      .catch(() => setError("Gagal memuat template."));
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchaseId, partnerOne, partnerTwo, eventDate, eventTime, venue, address, story }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal membuat undangan.");
      router.push(`/dashboard/undangan/${data.invitation.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="dashboard-page">
    <header className="dashboard-nav"><Link href="/dashboard" className="text-link"><ArrowLeft size={15}/> Kembali ke dashboard</Link><span className="brand">temuhari<span className="brand-dot">.</span></span></header>
    <section className="dashboard-welcome"><div className="eyebrow">CREATE YOUR INVITATION</div><h1>Mulai cerita <em>kalian.</em></h1><p>Isi informasi dasar. Kamu bisa melengkapi detail lainnya setelah undangan dibuat.</p></section>
    {templates.length === 0 ? <div className="dashboard-empty"><Heart/><h3>Belum ada template yang bisa digunakan</h3><p>Pembelian template harus berstatus lunas dan belum pernah digunakan.</p><Link href="/dashboard" className="text-link">Kembali ke dashboard</Link></div> : (
      <form className="invitation-form" onSubmit={submit}>
        <label>Template yang digunakan
          <select value={purchaseId} onChange={(event) => setPurchaseId(event.target.value)}>
            {templates.map((template) => <option key={template.id} value={template.id}>{template.name} · {template.category}</option>)}
          </select>
        </label>
        <div className="invitation-form-grid">
          <label>Nama mempelai pertama<input required minLength={2} maxLength={80} value={partnerOne} onChange={(event) => setPartnerOne(event.target.value)} placeholder="Contoh: Alana"/></label>
          <label>Nama mempelai kedua<input required minLength={2} maxLength={80} value={partnerTwo} onChange={(event) => setPartnerTwo(event.target.value)} placeholder="Contoh: Raka"/></label>
          <label>Tanggal acara<input type="date" required value={eventDate} onChange={(event) => setEventDate(event.target.value)}/></label>
          <label>Waktu acara<input type="time" value={eventTime} onChange={(event) => setEventTime(event.target.value)}/></label>
          <label className="wide-field">Nama lokasi<input required maxLength={160} value={venue} onChange={(event) => setVenue(event.target.value)} placeholder="Contoh: Grand Ballroom"/></label>
          <label className="wide-field">Alamat lengkap<input maxLength={250} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Alamat venue"/></label>
          <label className="wide-field">Cerita singkat (opsional)<textarea rows={4} maxLength={1500} value={story} onChange={(event) => setStory(event.target.value)} placeholder="Tuliskan cerita atau pesan untuk tamu..."/></label>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <button className="button button-dark auth-submit" disabled={loading}>{loading ? "Membuat undangan..." : "Buat draft undangan"} <Heart size={15}/></button>
      </form>
    )}
  </main>;
}
