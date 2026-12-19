"use client";

import { useState } from "react";

type Props = {
  initial: { whatsappNumber: string; businessName: string; defaultWhatsappMessage: string; supportMessage: string };
};

export function SettingsForm({ initial }: Props) {
  const [values, setValues] = useState(initial);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setMessage("");
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await response.json().catch(() => ({}));
    setSaving(false);
    setMessage(response.ok ? "Pengaturan tersimpan." : data.error || "Gagal menyimpan.");
  }

  const set = (key: keyof Props["initial"]) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues(v => ({ ...v, [key]: e.target.value }));

  return (
    <form onSubmit={save} className="stack">
      <label>
        Nomor WhatsApp admin
        <input value={values.whatsappNumber} onChange={set("whatsappNumber")} placeholder="081234567890" inputMode="tel" />
        <small className="muted">Format Indonesia. Boleh diawali 0 atau 62. Kosongkan untuk menonaktifkan pemesanan.</small>
      </label>
      <label>
        Nama usaha
        <input value={values.businessName} onChange={set("businessName")} maxLength={80} required />
      </label>
      <label>
        Pesan pembuka order (dikirim otomatis ke WhatsApp admin)
        <textarea value={values.defaultWhatsappMessage} onChange={set("defaultWhatsappMessage")} rows={3} maxLength={1000} required />
      </label>
      <label>
        Pesan bantuan pelanggan
        <textarea value={values.supportMessage} onChange={set("supportMessage")} rows={3} maxLength={1000} required />
      </label>
      <button className="button button-dark" type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan pengaturan"}</button>
      {message && <p className="muted small">{message}</p>}
    </form>
  );
}
