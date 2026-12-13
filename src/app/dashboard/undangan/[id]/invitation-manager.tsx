"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Eye, EyeOff, Globe, MessageCircle, Save, Trash2, UserPlus, Users } from "lucide-react";
import type { EventData } from "@/lib/invitation";

type RsvpStatus = "ATTENDING" | "NOT_ATTENDING" | "MAYBE";
type Guest = { id: string; name: string; phone: string | null; token: string; rsvp: { status: RsvpStatus; partySize: number; message: string | null } | null };
type GuestbookEntry = { id: string; guestName: string; message: string; isApproved: boolean; createdAt: string };
type Props = {
  invitation: { id: string; slug: string; title: string; isPublished: boolean; templateName: string; eventData: EventData };
  initialGuests: Guest[];
  initialGuestbook: GuestbookEntry[];
};
type Tab = "detail" | "tamu" | "ucapan";

const RSVP_LABEL: Record<RsvpStatus, string> = { ATTENDING: "Hadir", NOT_ATTENDING: "Tidak hadir", MAYBE: "Masih ragu" };

async function api<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error((data as { error?: string }).error || "Terjadi kesalahan.");
  return data as T;
}

/** Turn a local Indonesian number (08xx) into wa.me format (628xx). */
function waNumber(phone: string | null) {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function InvitationManager({ invitation, initialGuests, initialGuestbook }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("detail");
  const [form, setForm] = useState<EventData>(invitation.eventData);
  const [title, setTitle] = useState(invitation.title);
  const [isPublished, setIsPublished] = useState(invitation.isPublished);
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>(initialGuestbook);
  const [origin, setOrigin] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [guestInput, setGuestInput] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => { setOrigin(window.location.origin); }, []);

  const publicUrl = `${origin}/i/${invitation.slug}`;
  const guestUrl = (token: string) => `${publicUrl}?to=${encodeURIComponent(token)}`;

  const stats = useMemo(() => {
    const attending = guests.filter(g => g.rsvp?.status === "ATTENDING");
    return {
      total: guests.length,
      attending: attending.length,
      people: attending.reduce((sum, g) => sum + (g.rsvp?.partySize || 0), 0),
      declined: guests.filter(g => g.rsvp?.status === "NOT_ATTENDING").length,
      waiting: guests.filter(g => !g.rsvp).length,
    };
  }, [guests]);

  function flash(message: string) { setNotice(message); setError(""); setTimeout(() => setNotice(""), 3000); }
  function fail(err: unknown) { setError(err instanceof Error ? err.message : "Terjadi kesalahan."); setNotice(""); }
  function set<K extends keyof EventData>(key: K, value: string) { setForm(prev => ({ ...prev, [key]: value })); }

  async function copy(text: string, key: string) {
    try { await navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(null), 1800); }
    catch { setError("Gagal menyalin. Salin tautan secara manual."); }
  }

  async function saveDetails(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy("save");
    try {
      const data = await api<{ invitation: { title: string } }>(`/api/invitations/${invitation.id}`, { method: "PATCH", body: JSON.stringify({ eventData: form }) });
      setTitle(data.invitation.title); flash("Perubahan tersimpan."); router.refresh();
    } catch (err) { fail(err); } finally { setBusy(null); }
  }

  async function togglePublish() {
    setBusy("publish");
    try {
      await api(`/api/invitations/${invitation.id}`, { method: "PATCH", body: JSON.stringify({ isPublished: !isPublished }) });
      setIsPublished(!isPublished); flash(!isPublished ? "Undangan sudah dipublikasikan." : "Undangan dikembalikan ke draft.");
    } catch (err) { fail(err); } finally { setBusy(null); }
  }

  async function addGuests(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // One guest per line. Optional phone after a comma: "Budi Santoso, 0812..."
    const list = guestInput.split("\n").map(line => line.trim()).filter(Boolean).map(line => {
      const [name, phone] = line.split(",").map(part => part.trim());
      return { name, phone: phone || "" };
    });
    if (list.length === 0) return;
    setBusy("guests");
    try {
      const data = await api<{ guests: Guest[] }>(`/api/invitations/${invitation.id}/guests`, { method: "POST", body: JSON.stringify({ guests: list }) });
      setGuests(prev => [...data.guests, ...prev]); setGuestInput(""); flash(`${data.guests.length} tamu ditambahkan.`);
    } catch (err) { fail(err); } finally { setBusy(null); }
  }

  async function removeGuest(guest: Guest) {
    if (!window.confirm(`Hapus ${guest.name} dari daftar tamu? Tautan pribadinya tidak akan berlaku lagi.`)) return;
    setBusy(`guest-${guest.id}`);
    try {
      await api(`/api/invitations/${invitation.id}/guests/${guest.id}`, { method: "DELETE" });
      setGuests(prev => prev.filter(g => g.id !== guest.id));
    } catch (err) { fail(err); } finally { setBusy(null); }
  }

  async function moderate(entry: GuestbookEntry, action: "approve" | "hide" | "delete") {
    setBusy(`gb-${entry.id}`);
    try {
      if (action === "delete") {
        if (!window.confirm("Hapus ucapan ini?")) return;
        await api(`/api/invitations/${invitation.id}/guestbook/${entry.id}`, { method: "DELETE" });
        setGuestbook(prev => prev.filter(g => g.id !== entry.id));
      } else {
        const isApproved = action === "approve";
        await api(`/api/invitations/${invitation.id}/guestbook/${entry.id}`, { method: "PATCH", body: JSON.stringify({ isApproved }) });
        setGuestbook(prev => prev.map(g => (g.id === entry.id ? { ...g, isApproved } : g)));
      }
    } catch (err) { fail(err); } finally { setBusy(null); }
  }

  async function deleteInvitation() {
    if (!window.confirm("Hapus undangan ini beserta seluruh daftar tamu, RSVP, dan ucapan? Tindakan ini tidak bisa dibatalkan.")) return;
    setBusy("delete");
    try {
      await api(`/api/invitations/${invitation.id}`, { method: "DELETE" });
      router.replace("/dashboard"); router.refresh();
    } catch (err) { fail(err); setBusy(null); }
  }

  function waMessage(guest: Guest) {
    const text = `Kepada Yth. ${guest.name},\n\nTanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di acara pernikahan kami.\n\n${guestUrl(guest.token)}\n\nMerupakan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.\n\nTerima kasih,\n${title}`;
    const number = waNumber(guest.phone);
    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  }

  const pendingCount = guestbook.filter(g => !g.isApproved).length;

  return (
    <main className="dashboard-page">
      <header className="dashboard-nav">
        <Link href="/dashboard" className="text-link"><ArrowLeft size={15} /> Kembali ke dashboard</Link>
        <span className="brand">temuhari<span className="brand-dot">.</span></span>
      </header>

      <section className="dashboard-welcome manage-head">
        <div>
          <div className="eyebrow">MANAGE INVITATION · {invitation.templateName.toUpperCase()}</div>
          <h1>{title}</h1>
          <p><span className={`status-pill ${isPublished ? "is-live" : ""}`}>{isPublished ? "Dipublikasikan" : "Draft"}</span> {isPublished ? "Tamu sudah bisa membuka undangan." : "Hanya kamu yang bisa melihat undangan ini."}</p>
        </div>
        <div className="manage-actions">
          <a className="button button-light" href={`/i/${invitation.slug}`} target="_blank" rel="noreferrer"><Eye size={15} /> Pratinjau</a>
          <button className="button button-dark" onClick={togglePublish} disabled={busy === "publish"}>
            {isPublished ? <><EyeOff size={15} /> Jadikan draft</> : <><Globe size={15} /> Publikasikan</>}
          </button>
        </div>
      </section>

      {isPublished && origin && (
        <div className="share-bar">
          <span>Tautan umum</span>
          <code>{publicUrl}</code>
          <button onClick={() => copy(publicUrl, "public")}>{copied === "public" ? <Check size={14} /> : <Copy size={14} />} {copied === "public" ? "Tersalin" : "Salin"}</button>
        </div>
      )}

      {(notice || error) && <div className={error ? "auth-error manage-alert" : "manage-notice manage-alert"}>{error || notice}</div>}

      <nav className="manage-tabs">
        <button className={tab === "detail" ? "active" : ""} onClick={() => setTab("detail")}>Detail acara</button>
        <button className={tab === "tamu" ? "active" : ""} onClick={() => setTab("tamu")}>Tamu & RSVP <small>{guests.length}</small></button>
        <button className={tab === "ucapan" ? "active" : ""} onClick={() => setTab("ucapan")}>Ucapan {pendingCount > 0 && <small>{pendingCount} baru</small>}</button>
      </nav>

      {tab === "detail" && (
        <form className="invitation-form manage-form" onSubmit={saveDetails}>
          <div className="invitation-form-grid">
            <label>Nama mempelai pertama<input required minLength={2} maxLength={80} value={form.partnerOne} onChange={e => set("partnerOne", e.target.value)} /></label>
            <label>Nama mempelai kedua<input required minLength={2} maxLength={80} value={form.partnerTwo} onChange={e => set("partnerTwo", e.target.value)} /></label>
            <label>Orang tua mempelai pertama<input maxLength={160} value={form.partnerOneParents} onChange={e => set("partnerOneParents", e.target.value)} placeholder="Putri dari Bapak ... & Ibu ..." /></label>
            <label>Orang tua mempelai kedua<input maxLength={160} value={form.partnerTwoParents} onChange={e => set("partnerTwoParents", e.target.value)} placeholder="Putra dari Bapak ... & Ibu ..." /></label>
            <label>Tanggal acara<input type="date" required value={form.eventDate} onChange={e => set("eventDate", e.target.value)} /></label>
            <label>Waktu akad / pemberkatan<input maxLength={40} value={form.ceremonyTime} onChange={e => set("ceremonyTime", e.target.value)} placeholder="08.00 – 10.00 WIB" /></label>
            <label>Waktu resepsi<input maxLength={40} value={form.eventTime} onChange={e => set("eventTime", e.target.value)} placeholder="11.00 – 14.00 WIB" /></label>
            <label>Nama lokasi<input required maxLength={160} value={form.venue} onChange={e => set("venue", e.target.value)} /></label>
            <label className="wide-field">Alamat lengkap<input maxLength={250} value={form.address} onChange={e => set("address", e.target.value)} /></label>
            <label className="wide-field">Tautan Google Maps<input type="url" maxLength={500} value={form.mapsUrl} onChange={e => set("mapsUrl", e.target.value)} placeholder="https://maps.app.goo.gl/..." /></label>
            <label className="wide-field">Foto sampul (URL gambar, opsional)<input type="url" maxLength={500} value={form.coverImage} onChange={e => set("coverImage", e.target.value)} placeholder="https://..." /><span className="field-hint">Unggah foto langsung akan tersedia setelah media storage terhubung.</span></label>
            <label className="wide-field">Kata pengantar<textarea rows={3} maxLength={1000} value={form.greeting} onChange={e => set("greeting", e.target.value)} placeholder="Merupakan suatu kehormatan dan kebahagiaan bagi kami..." /></label>
            <label className="wide-field">Cerita kami<textarea rows={4} maxLength={1500} value={form.story} onChange={e => set("story", e.target.value)} /></label>
          </div>
          <button className="button button-dark auth-submit" disabled={busy === "save"}><Save size={15} /> {busy === "save" ? "Menyimpan..." : "Simpan perubahan"}</button>
        </form>
      )}

      {tab === "tamu" && (
        <section className="manage-guests">
          <div className="dashboard-stats rsvp-stats">
            <article><span>Total tamu</span><strong>{stats.total}</strong></article>
            <article><span>Hadir ({stats.people} orang)</span><strong>{stats.attending}</strong></article>
            <article><span>Tidak hadir</span><strong>{stats.declined}</strong></article>
            <article><span>Belum menjawab</span><strong>{stats.waiting}</strong></article>
          </div>

          <form className="invitation-form guest-add" onSubmit={addGuests}>
            <label>Tambah tamu<textarea rows={4} value={guestInput} onChange={e => setGuestInput(e.target.value)} placeholder={"Satu tamu per baris. Nomor WhatsApp opsional setelah koma:\nBudi Santoso, 081234567890\nKeluarga Ibu Rina"} /></label>
            <button className="button button-dark auth-submit" disabled={busy === "guests" || !guestInput.trim()}><UserPlus size={15} /> {busy === "guests" ? "Menambahkan..." : "Tambahkan"}</button>
          </form>

          {!isPublished && guests.length > 0 && <p className="field-hint guest-hint">Publikasikan undangan terlebih dahulu agar tautan tamu bisa dibuka.</p>}

          {guests.length === 0 ? (
            <div className="dashboard-empty compact"><Users size={22} /><p>Belum ada tamu. Setiap tamu akan mendapat tautan pribadi dengan namanya.</p></div>
          ) : (
            <div className="dashboard-list guest-list">
              {guests.map(guest => (
                <article key={guest.id}>
                  <div>
                    <strong>{guest.name}</strong>
                    <span>
                      {guest.phone || "Tanpa nomor"} · {guest.rsvp ? `${RSVP_LABEL[guest.rsvp.status]}${guest.rsvp.status === "ATTENDING" ? ` (${guest.rsvp.partySize} orang)` : ""}` : "Belum RSVP"}
                    </span>
                    {guest.rsvp?.message && <em>“{guest.rsvp.message}”</em>}
                  </div>
                  <div className="guest-actions">
                    <button onClick={() => copy(guestUrl(guest.token), guest.id)} title="Salin tautan pribadi">{copied === guest.id ? <Check size={14} /> : <Copy size={14} />}</button>
                    <a href={waMessage(guest)} target="_blank" rel="noreferrer" title="Kirim via WhatsApp"><MessageCircle size={14} /></a>
                    <button onClick={() => removeGuest(guest)} disabled={busy === `guest-${guest.id}`} title="Hapus tamu"><Trash2 size={14} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "ucapan" && (
        <section className="manage-guests">
          {guestbook.length === 0 ? (
            <div className="dashboard-empty compact"><MessageCircle size={22} /><p>Ucapan dan doa dari tamu akan muncul di sini untuk kamu setujui.</p></div>
          ) : (
            <div className="dashboard-list guest-list">
              {guestbook.map(entry => (
                <article key={entry.id}>
                  <div>
                    <strong>{entry.guestName}</strong>
                    <span>{new Date(entry.createdAt).toLocaleString("id-ID")} · {entry.isApproved ? "Tampil di undangan" : "Menunggu persetujuan"}</span>
                    <em>“{entry.message}”</em>
                  </div>
                  <div className="guest-actions">
                    {entry.isApproved
                      ? <button onClick={() => moderate(entry, "hide")} disabled={busy === `gb-${entry.id}`} title="Sembunyikan"><EyeOff size={14} /></button>
                      : <button onClick={() => moderate(entry, "approve")} disabled={busy === `gb-${entry.id}`} title="Setujui"><Check size={14} /></button>}
                    <button onClick={() => moderate(entry, "delete")} disabled={busy === `gb-${entry.id}`} title="Hapus"><Trash2 size={14} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="backdrop-cta">
        <div><strong>Butuh backdrop untuk acara ini?</strong><span>Pesan dekorasi dari rekanan kami, Mumtaz Project. Tanggal dan lokasi terisi otomatis.</span></div>
        <Link className="button button-dark" href={`/backdrop?undangan=${invitation.id}#pesan`}>Pesan backdrop</Link>
      </section>

      <section className="danger-zone">
        <div><strong>Hapus undangan</strong><span>Menghapus undangan, daftar tamu, RSVP, dan ucapan secara permanen.</span></div>
        <button onClick={deleteInvitation} disabled={busy === "delete"}><Trash2 size={14} /> Hapus</button>
      </section>
      <footer className="dashboard-footer">© 2026 TemuHari · Dibuat untuk setiap cerita.</footer>
    </main>
  );
}
