"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";

type RsvpStatus = "ATTENDING" | "NOT_ATTENDING" | "MAYBE";
type Wish = { id: string; guestName: string; message: string; createdAt: string };

export function RsvpForm({ token, guestName, initial, disabled }: { token: string; guestName: string; initial: { status: RsvpStatus; partySize: number; message: string | null } | null; disabled: boolean }) {
  const [status, setStatus] = useState<RsvpStatus>(initial?.status || "ATTENDING");
  const [partySize, setPartySize] = useState(initial?.partySize || 1);
  const [message, setMessage] = useState(initial?.message || "");
  const [result, setResult] = useState(initial ? "Terima kasih, konfirmasimu sudah kami terima. Kamu masih bisa mengubahnya." : "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch("/api/rsvp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, status, partySize: status === "ATTENDING" ? partySize : 1, message }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan konfirmasi.");
      setResult("Terima kasih, konfirmasimu sudah kami terima.");
    } catch (err) { setError(err instanceof Error ? err.message : "Terjadi kesalahan."); } finally { setLoading(false); }
  }

  return <form className="invite-form" onSubmit={submit}>
    <p>Halo <strong>{guestName}</strong>, mohon konfirmasi kehadiranmu.</p>
    <div className="rsvp-options">
      {([["ATTENDING", "Hadir"], ["NOT_ATTENDING", "Tidak hadir"], ["MAYBE", "Masih ragu"]] as const).map(([value, label]) =>
        <button type="button" key={value} className={status === value ? "active" : ""} onClick={() => setStatus(value)}>{label}</button>)}
    </div>
    {status === "ATTENDING" && <label>Jumlah orang<select value={partySize} onChange={e => setPartySize(Number(e.target.value))}>{[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} orang</option>)}</select></label>}
    <label>Pesan (opsional)<textarea rows={3} maxLength={1000} value={message} onChange={e => setMessage(e.target.value)}/></label>
    {error && <div className="auth-error">{error}</div>}
    {result && !error && <div className="manage-notice">{result}</div>}
    <button className="button button-dark" disabled={loading || disabled}>{loading ? "Menyimpan..." : "Kirim konfirmasi"}</button>
    {disabled && <small className="field-hint">Form aktif setelah undangan dipublikasikan.</small>}
  </form>;
}

export function GuestbookSection({ slug, token, defaultName, wishes, disabled }: { slug: string; token: string; defaultName: string; wishes: Wish[]; disabled: boolean }) {
  const [guestName, setGuestName] = useState(defaultName);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const response = await fetch("/api/guestbook", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, token, guestName, message }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal mengirim ucapan.");
      setResult(data.message); setMessage("");
    } catch (err) { setError(err instanceof Error ? err.message : "Terjadi kesalahan."); } finally { setLoading(false); }
  }

  return <section className="invite-wishes" id="ucapan">
    <span className="eyebrow">WISHES & PRAYERS</span>
    <h2>Ucapan & doa</h2>
    <form className="invite-form" onSubmit={submit}>
      {!token && <label>Nama<input required minLength={2} maxLength={80} value={guestName} onChange={e => setGuestName(e.target.value)}/></label>}
      <label>Ucapan<textarea required minLength={2} maxLength={500} rows={3} value={message} onChange={e => setMessage(e.target.value)} placeholder="Tuliskan doa terbaikmu untuk kedua mempelai..."/></label>
      {error && <div className="auth-error">{error}</div>}
      {result && !error && <div className="manage-notice">{result}</div>}
      <button className="button button-dark" disabled={loading || disabled}><Send size={14}/> {loading ? "Mengirim..." : "Kirim ucapan"}</button>
    </form>
    {wishes.length > 0 && <div className="wish-list">{wishes.map(w => <article key={w.id}><strong>{w.guestName}</strong><p>{w.message}</p><small>{new Date(w.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</small></article>)}</div>}
  </section>;
}
