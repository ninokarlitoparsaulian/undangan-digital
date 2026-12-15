"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/wedding/actions";

type Action = (prev: FormState, data: FormData) => Promise<FormState>;

export function LoginForm({ action, title }: { action: Action; title: string }) {
  const [state, submit, pending] = useActionState<FormState, FormData>(action, undefined);
  return (
    <form action={submit} className="wed-card wed-form">
      <h1>{title}</h1>
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Kata sandi<input name="password" type="password" autoComplete="current-password" required /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="wed-hp" />
      {state?.error && <p role="alert" className="wed-error">{state.error}</p>}
      <button type="submit" disabled={pending}>{pending ? "Memproses…" : "Masuk"}</button>
    </form>
  );
}

export function PasswordForm({ action, title }: { action: Action; title: string }) {
  const [state, submit, pending] = useActionState<FormState, FormData>(action, undefined);
  return (
    <form action={submit} className="wed-card wed-form">
      <h1>{title}</h1>
      <label>Kata sandi saat ini<input name="current" type="password" autoComplete="current-password" /></label>
      <label>Kata sandi baru (minimal 15 karakter)<input name="password" type="password" minLength={15} autoComplete="new-password" required /></label>
      <label>Ulangi kata sandi baru<input name="confirmation" type="password" minLength={15} autoComplete="new-password" required /></label>
      {state?.error && <p role="alert" className="wed-error">{state.error}</p>}
      <button type="submit" disabled={pending}>{pending ? "Menyimpan…" : "Simpan"}</button>
    </form>
  );
}
