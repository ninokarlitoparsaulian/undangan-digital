import { redirect } from "next/navigation";
import { ApiError } from "./http";
import { authenticate, type WedRole } from "./auth";

// For server components: return the signed-in user, or redirect to the right page.
export async function currentUser(role: WedRole) {
  const loginPath = role === "ADMIN" ? "/wedding/admin/masuk" : "/wedding/masuk";
  try {
    const user = await authenticate();
    if (user.role !== role) redirect(loginPath);
    return user;
  } catch (error) {
    if (error instanceof ApiError && error.code === "UNAUTHENTICATED") redirect(loginPath);
    if (error instanceof ApiError && error.message === "Password change required") {
      redirect(role === "ADMIN" ? "/wedding/admin/ganti-sandi" : "/wedding/dashboard/ganti-sandi");
    }
    throw error;
  }
}
