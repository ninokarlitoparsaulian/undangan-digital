"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Browser upload: reserve a slot, PUT the file directly to R2, then confirm.
export function MediaUpload({ orderId, kindHint }: { orderId: string; kindHint: string }) {
  const router = useRouter();
  const [message, setMessage] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  async function upload(file: File) {
    setBusy(true);
    setMessage(`Mengunggah ${file.name}…`);
    try {
      const reserve = await fetch(`/api/wedding/orders/${orderId}/media/reserve`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ contentType: file.type, sizeBytes: file.size }),
      });
      const reserved = await reserve.json();
      if (!reserve.ok) throw new Error(reserved.error?.message ?? "Unggah ditolak.");
      const put = await fetch(reserved.data.uploadUrl, { method: "PUT", headers: { "content-type": file.type }, body: file });
      if (!put.ok) throw new Error("Berkas gagal dikirim ke penyimpanan.");
      const confirm = await fetch(`/api/wedding/orders/${orderId}/media/${reserved.data.id}/confirm`, { method: "POST" });
      const confirmed = await confirm.json();
      if (!confirm.ok) throw new Error(confirmed.error?.message ?? "Berkas tidak valid.");
      setMessage("Berkas diterima. Pratinjau akan tampil setelah diproses.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unggah gagal.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wed-card">
      <label>
        {kindHint}
        <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" disabled={busy}
          onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} />
      </label>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
