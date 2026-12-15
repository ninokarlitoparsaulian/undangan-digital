"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError } from "@/lib/wedding/http";
import { emailSchema, newPasswordSchema } from "@/lib/wedding/identity";
import { changePassword, login, loginRateLimited, logout } from "@/lib/wedding/auth";
import { createSession, clearSessionCookie } from "@/lib/wedding/session";
import { headers } from "next/headers";

export type FormState = { error?: string } | undefined;

async function ip() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function loginAction(_prev: FormState, data: FormData): Promise<FormState> {
  const parsed = z.object({ email: emailSchema, password: z.string().min(1).max(128) })
    .safeParse({ email: String(data.get("email") ?? ""), password: String(data.get("password") ?? "") });
  if (!parsed.success) return { error: "Email atau kata sandi tidak valid." };
  const honeypot = String(data.get("website") ?? "");
  try {
    if (!(await loginRateLimited(await ip(), parsed.data.email))) return { error: "Terlalu banyak percobaan. Coba lagi sebentar." };
    const user = await login(parsed.data.email, parsed.data.password, honeypot);
    await createSession(user.id, user.version);
    redirect(user.role === "ADMIN" ? "/wedding/admin" : "/wedding/dashboard");
  } catch (error) {
    if (error instanceof ApiError) return { error: "Email atau kata sandi salah." };
    throw error;
  }
}

export async function logoutAction() {
  await logout();
  await clearSessionCookie();
  redirect("/wedding/masuk");
}

export async function changePasswordAction(role: "ADMIN" | "CUSTOMER", _prev: FormState, data: FormData): Promise<FormState> {
  const next = newPasswordSchema.safeParse(String(data.get("password") ?? ""));
  const confirmation = String(data.get("confirmation") ?? "");
  if (!next.success) return { error: "Kata sandi baru minimal 15 karakter." };
  try {
    await changePassword(role, String(data.get("current") ?? ""), next.data, confirmation, await ip());
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
  redirect(role === "ADMIN" ? "/wedding/admin" : "/wedding/dashboard");
}
