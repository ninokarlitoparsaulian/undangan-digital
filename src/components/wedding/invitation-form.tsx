"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/wedding/actions";

type Media = { id: string; kind: string; processed: boolean };
type Track = { id: string; title: string };
type Values = Record<string, string>;

type Props = {
  action: (prev: FormState, data: FormData) => Promise<FormState>;
  publishAction: (formData: FormData) => Promise<void>;
  version: number;
  initialSlug: string;
  values: Values;
  media: Media[];
  tracks: Track[];
  musicId: string;
  locked: boolean;
};

const photoOptions = (media: Media[], selected: string) => (
  <>
    <option value="">— tidak dipilih —</option>
    {media.filter((m) => m.kind === "PHOTO").map((m) => (
      <option key={m.id} value={m.id} disabled={!m.processed}>
        {m.id.slice(0, 8)}{m.processed ? "" : " (diproses)"}{m.id === selected ? " ✓" : ""}
      </option>
    ))}
  </>
);

export function InvitationForm({ action, publishAction, version, initialSlug, values, media, tracks, musicId, locked }: Props) {
  const [state, submit, pending] = useActionState<FormState, FormData>(action, undefined);
  const v = (name: string) => values[name] ?? "";
  if (locked) return <p>Undangan tidak dapat diubah lagi.</p>;
  return (
    <>
      <form action={submit} className="wed-form">
        <input type="hidden" name="expectedVersion" value={version} />
        <h2>Mempelai</h2>
        <label>Nama mempelai wanita<input name="bride" defaultValue={v("bride")} maxLength={120} required /></label>
        <label>Nama mempelai pria<input name="groom" defaultValue={v("groom")} maxLength={120} required /></label>
        <label>Alamat undangan (slug, 3–60 huruf kecil, angka, tanda hubung)
          <input name="slug" defaultValue={initialSlug} pattern="[a-z0-9]+(-[a-z0-9]+)*" minLength={3} maxLength={60} required />
        </label>
        <label>Foto sampul<select name="coverPhoto" defaultValue={v("coverPhoto")}>{photoOptions(media, v("coverPhoto"))}</select></label>
        <label>Foto mempelai wanita<select name="bridePhoto" defaultValue={v("bridePhoto")}>{photoOptions(media, v("bridePhoto"))}</select></label>
        <label>Foto mempelai pria<select name="groomPhoto" defaultValue={v("groomPhoto")}>{photoOptions(media, v("groomPhoto"))}</select></label>

        <h2>Orang tua</h2>
        <label>Ayah mempelai wanita<input name="brideFather" defaultValue={v("brideFather")} maxLength={120} /></label>
        <label>Ibu mempelai wanita<input name="brideMother" defaultValue={v("brideMother")} maxLength={120} /></label>
        <label>Urutan anak (wanita)<input name="brideChildOrder" defaultValue={v("brideChildOrder")} maxLength={120} /></label>
        <label>Ayah mempelai pria<input name="groomFather" defaultValue={v("groomFather")} maxLength={120} /></label>
        <label>Ibu mempelai pria<input name="groomMother" defaultValue={v("groomMother")} maxLength={120} /></label>
        <label>Urutan anak (pria)<input name="groomChildOrder" defaultValue={v("groomChildOrder")} maxLength={120} /></label>

        <h2>Acara pertama</h2>
        <label>Judul<input name="firstTitle" defaultValue={v("firstTitle")} maxLength={120} /></label>
        <label>Tanggal<input name="firstDate" type="date" defaultValue={v("firstDate")} /></label>
        <label>Jam<input name="firstTime" type="time" defaultValue={v("firstTime")} /></label>
        <label>Tempat<input name="firstVenue" defaultValue={v("firstVenue")} maxLength={120} /></label>
        <label>Alamat<textarea name="firstAddress" defaultValue={v("firstAddress")} maxLength={300} /></label>
        <label>Tautan Google Maps (opsional)<input name="firstMapsUrl" type="url" defaultValue={v("firstMapsUrl")} maxLength={2048} /></label>

        <h2>Acara kedua (opsional)</h2>
        <label>Judul<input name="secondTitle" defaultValue={v("secondTitle")} maxLength={120} /></label>
        <label>Tanggal<input name="secondDate" type="date" defaultValue={v("secondDate")} /></label>
        <label>Jam<input name="secondTime" type="time" defaultValue={v("secondTime")} /></label>
        <label>Tempat<input name="secondVenue" defaultValue={v("secondVenue")} maxLength={120} /></label>
        <label>Alamat<textarea name="secondAddress" defaultValue={v("secondAddress")} maxLength={300} /></label>
        <label>Tautan Google Maps (opsional)<input name="secondMapsUrl" type="url" defaultValue={v("secondMapsUrl")} maxLength={2048} /></label>

        <h2>Cerita dan hadiah</h2>
        <label>Kisah kami<textarea name="story" defaultValue={v("story")} maxLength={3000} required /></label>
        <label>Sambutan (opsional)<textarea name="welcome" defaultValue={v("welcome")} maxLength={1500} /></label>
        <label>Doa (opsional)<textarea name="prayer" defaultValue={v("prayer")} maxLength={1500} /></label>
        <label>Ayat: teks<textarea name="verseText" defaultValue={v("verseText")} maxLength={1600} /></label>
        <label>Ayat: terjemahan<textarea name="verseTranslation" defaultValue={v("verseTranslation")} maxLength={2000} /></label>
        <label>Ayat: sumber<input name="verseSource" defaultValue={v("verseSource")} maxLength={150} /></label>
        <label>Bank<input name="bank" defaultValue={v("bank")} maxLength={120} /></label>
        <label>Nomor rekening<input name="account" defaultValue={v("account")} maxLength={120} /></label>
        <label>Atas nama<input name="holder" defaultValue={v("holder")} maxLength={120} /></label>

        <h2>Musik</h2>
        <label>Lagu latar
          <select name="musicId" defaultValue={musicId}>
            <option value="">Tanpa musik</option>
            {tracks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </label>

        {state?.error && <p role="alert" className="wed-error">{state.error}</p>}
        <button type="submit" disabled={pending}>{pending ? "Menyimpan…" : "Simpan draf"}</button>
      </form>
      <form action={publishAction} className="wed-form">
        <input type="hidden" name="expectedVersion" value={version} />
        <button type="submit">Terbitkan undangan</button>
        <p className="wed-hint">Setelah diterbitkan, konten, foto, musik, dan alamat tidak dapat diubah.</p>
      </form>
    </>
  );
}
