"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ORDER_STATUS_LABEL, ORDER_STATUSES } from "@/lib/order-status";

type Props = {
  orderId: string;
  status: string;
  paymentMethod: string;
  paymentReference: string;
  paymentNotes: string;
  adminNotes: string;
};

// Semua perubahan dikirim ke API admin yang memeriksa role di server.
export function OrderAdminForm(props: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(props.status);
  const [paymentMethod, setPaymentMethod] = useState(props.paymentMethod);
  const [paymentReference, setPaymentReference] = useState(props.paymentReference);
  const [paymentNotes, setPaymentNotes] = useState(props.paymentNotes);
  const [adminNotes, setAdminNotes] = useState(props.adminNotes);
  const [historyNote, setHistoryNote] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(next: Record<string, unknown>) {
    setSaving(true); setMessage("");
    const response = await fetch(`/api/admin/orders/${props.orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentMethod, paymentReference, paymentNotes, adminNotes, historyNote, ...next }),
    });
    const data = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) { setMessage(data.error || "Gagal menyimpan."); return; }
    setHistoryNote("");
    setMessage("Tersimpan.");
    router.refresh();
  }

  const markPaid = () => {
    if (!paymentMethod.trim()) { setMessage("Isi metode pembayaran terlebih dahulu."); return; }
    if (!window.confirm("Tandai pesanan ini sudah dibayar dan aktifkan akses undangan pelanggan?")) return;
    save({ status: "PAID" });
  };

  return (
    <div className="stack">
      <label>
        Status pesanan
        <select value={status} onChange={e => setStatus(e.target.value)}>
          {ORDER_STATUSES.map(s => <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>)}
        </select>
      </label>
      <label>
        Metode pembayaran (manual)
        <input value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} maxLength={80} placeholder="Transfer BCA, QRIS, Tunai, dll." />
      </label>
      <label>
        Referensi pembayaran
        <input value={paymentReference} onChange={e => setPaymentReference(e.target.value)} maxLength={120} placeholder="Nomor transfer atau bukti" />
      </label>
      <label>
        Catatan pembayaran
        <textarea value={paymentNotes} onChange={e => setPaymentNotes(e.target.value)} rows={2} maxLength={1000} />
      </label>
      <label>
        Catatan internal
        <textarea value={adminNotes} onChange={e => setAdminNotes(e.target.value)} rows={3} maxLength={2000} />
      </label>
      <label>
        Keterangan perubahan status (opsional, masuk riwayat)
        <input value={historyNote} onChange={e => setHistoryNote(e.target.value)} maxLength={500} />
      </label>
      <div className="guest-actions">
        <button className="button button-dark" type="button" disabled={saving} onClick={() => save({ status })}>Simpan</button>
        <button className="button" type="button" disabled={saving || props.status === "PAID"} onClick={markPaid}>Tandai sudah dibayar</button>
      </div>
      {message && <p className="muted small">{message}</p>}
    </div>
  );
}
