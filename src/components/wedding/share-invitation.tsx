"use client";

import { useRef, useState } from "react";
import { guestNameLimit } from "@/lib/wedding/guest-name";
import { buildInvitationShare } from "@/lib/wedding/invitation-share";

// Builds a personalised WhatsApp message for one guest. Nothing is sent by the app itself.
export function ShareInvitation({ slug, couple }: { slug: string; couple: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [origin, setOrigin] = useState("");
  const [name, setName] = useState("");
  const share = origin ? buildInvitationShare(origin, slug, couple, name) : null;

  return (
    <>
      <button type="button" className="wed-button" onClick={() => {
        setName("");
        setOrigin(window.location.origin);
        dialog.current?.showModal();
      }}>
        Bagikan via WhatsApp
      </button>
      <dialog ref={dialog} className="wed-dialog" aria-labelledby="wed-share-title">
        <h2 id="wed-share-title">Bagikan via WhatsApp</h2>
        <p>Masukkan nama tamu yang akan tampil di undangan, lalu lanjutkan ke WhatsApp.</p>
        <label>Nama tamu
          <input value={name} onChange={(event) => setName(event.target.value)} autoFocus required maxLength={guestNameLimit} placeholder="Contoh: Bapak Andi & Ibu" />
        </label>
        {share && <div className="wed-preview"><strong>Pratinjau pesan</strong><p style={{ whiteSpace: "pre-line" }}>{share.message}</p></div>}
        <div>
          <button type="button" className="wed-button" onClick={() => dialog.current?.close()}>Batal</button>{" "}
          {share
            ? <a className="wed-button" href={share.href} target="_blank" rel="noopener noreferrer">Lanjutkan ke WhatsApp</a>
            : <button type="button" className="wed-button" disabled>Lanjutkan ke WhatsApp</button>}
        </div>
      </dialog>
    </>
  );
}
