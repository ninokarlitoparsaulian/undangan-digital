"use client";

import { useActionState } from "react";
import type { AdminState } from "@/app/wedding/admin/actions";

export function CreateCustomerForm({ action }: { action: (prev: AdminState, data: FormData) => Promise<AdminState> }) {
  const [state, submit, pending] = useActionState<AdminState, FormData>(action, undefined);
  return (
    <form action={submit} className="wed-form">
      <label>Email customer<input name="email" type="email" required /></label>
      <button type="submit" disabled={pending}>{pending ? "Membuat…" : "Buat akun"}</button>
      {state?.error && <p role="alert" className="wed-error">{state.error}</p>}
      {state?.credential && (
        <p role="status">Akun {state.email} dibuat. Kata sandi sementara (sekali tampil, berlaku 24 jam): <code>{state.credential}</code></p>
      )}
    </form>
  );
}
