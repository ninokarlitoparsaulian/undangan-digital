"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApiError } from "@/lib/wedding/http";
import { currentUser } from "@/lib/wedding/guard";
import { emailSchema } from "@/lib/wedding/identity";
import { assignOrder, changeThemeAvailability } from "@/lib/wedding/orders";
import { createCustomer, updateCustomer } from "@/lib/wedding/users";

export type AdminState = { error?: string; credential?: string; email?: string } | undefined;

export async function assignAction(data: FormData) {
  await currentUser("ADMIN");
  const customerId = z.uuid().safeParse(String(data.get("customerId") ?? ""));
  const themeId = String(data.get("themeId") ?? "");
  if (!customerId.success || !themeId) return;
  try {
    await assignOrder(customerId.data, themeId);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  }
  revalidatePath("/wedding/admin");
}

export async function toggleThemeAction(data: FormData) {
  await currentUser("ADMIN");
  const themeId = String(data.get("themeId") ?? "");
  const expectedVersion = Number(data.get("expectedVersion"));
  const active = data.get("active") === "true";
  try {
    await changeThemeAvailability(themeId, expectedVersion, active);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  }
  revalidatePath("/wedding/admin");
}

export async function createCustomerAction(_prev: AdminState, data: FormData): Promise<AdminState> {
  await currentUser("ADMIN");
  const email = emailSchema.safeParse(String(data.get("email") ?? ""));
  if (!email.success) return { error: "Email tidak valid." };
  try {
    const created = await createCustomer(email.data);
    revalidatePath("/wedding/admin");
    // The temporary credential is shown once to the admin and must be delivered out-of-band.
    return { credential: created.credential, email: created.email };
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
}

export async function customerAction(data: FormData) {
  await currentUser("ADMIN");
  const id = z.uuid().safeParse(String(data.get("id") ?? ""));
  const expectedVersion = Number(data.get("expectedVersion"));
  const action = z.enum(["activate", "deactivate", "reset-password"]).safeParse(String(data.get("action") ?? ""));
  if (!id.success || !action.success) return;
  try {
    await updateCustomer(id.data, expectedVersion, action.data);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  }
  revalidatePath("/wedding/admin");
}
