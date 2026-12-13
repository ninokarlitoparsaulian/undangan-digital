"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";

type Status = "NEW" | "CONTACTED" | "CONFIRMED" | "DONE" | "CANCELLED";
const LABEL: Record<Status, string> = { NEW: "Baru", CONTACTED: "Sudah dihubungi", CONFIRMED: "Terkonfirmasi", DONE: "Selesai", CANCELLED: "Dibatalkan" };

function waNumber(phone: string) { const d = phone.replace(/\D/g, ""); return d.startsWith("0") ? `62${d.slice(1)}` : d; }

export function AdminOrderRow({ order }: { order: { id: string; code: string; name: string; phone: string; eventType: string; eventDate: string; location: string; notes: string | null; status: Status; adminNote: string | null; packageName: string | null } }) {
  const [status, setStatus] = useState<Status>(order.status);
  const [note, setNote] = useState(order.adminNote || "");
  const [msg, setMsg] = useState("");

  async function save(next: { status?: Status; adminNote?: string }) {
    setMsg("Menyimpan...");
    const r = await fetch(`/api/admin/backdrop/orders/${order.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
    const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? "Tersimpan" : d.error || "Gagal");
  }

  return <article>
    <div>
      <strong>{order.code} · {order.name}</strong>
      <span>{order.eventType}{order.packageName ? ` · ${order.packageName}` : ""} · {new Date(order.eventDate).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })}</span>
      <span>{order.location}</span>
      {order.notes && <em>“{order.notes}”</em>}
      <input className="admin-note" value={note} placeholder="Catatan internal (harga deal, DP, dll.)" onChange={e => setNote(e.target.value)} onBlur={() => note !== (order.adminNote || "") && save({ adminNote: note })}/>
    </div>
    <div className="guest-actions">
      <a href={`https://wa.me/${waNumber(order.phone)}`} target="_blank" rel="noreferrer" title="Chat pelanggan"><MessageCircle size={14}/></a>
      <select value={status} onChange={e => { const s = e.target.value as Status; setStatus(s); save({ status: s }); }}>{(Object.keys(LABEL) as Status[]).map(s => <option key={s} value={s}>{LABEL[s]}</option>)}</select>
      {msg && <small>{msg}</small>}
    </div>
  </article>;
}
