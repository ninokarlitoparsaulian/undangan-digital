import { currentUser } from "@/lib/wedding/guard";
import { prisma } from "@/lib/prisma";
import { listThemes } from "@/lib/wedding/orders";
import { listCustomers } from "@/lib/wedding/users";
import { assignAction, customerAction, toggleThemeAction, createCustomerAction } from "./actions";
import { CreateCustomerForm } from "@/components/wedding/admin-create-customer";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  await currentUser("ADMIN");
  const [pending, themes, customers] = await Promise.all([
    prisma.wedOrder.findMany({ where: { status: "ASSIGNED" }, orderBy: { createdAt: "desc" }, include: { customer: { select: { email: true } } } }),
    listThemes(),
    listCustomers(),
  ]);
  return (
    <>
      <h1>Admin</h1>

      <section className="wed-card">
        <h2>Tema</h2>
        <table className="wed-table">
          <thead><tr><th>Tema</th><th>Status</th><th>Draf</th><th>Live</th><th /></tr></thead>
          <tbody>
            {themes.map((t) => (
              <tr key={t.themeId}>
                <td>{t.themeId}</td>
                <td>{t.active ? "Aktif" : "Nonaktif"}</td>
                <td>{t.draftCount}</td>
                <td>{t.liveCount}</td>
                <td>
                  <form action={toggleThemeAction}>
                    <input type="hidden" name="themeId" value={t.themeId} />
                    <input type="hidden" name="expectedVersion" value={t.version} />
                    <input type="hidden" name="active" value={String(!t.active)} />
                    <button type="submit" className="wed-button">{t.active ? "Nonaktifkan" : "Aktifkan"}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="wed-card">
        <h2>Pesanan baru (draf)</h2>
        {pending.length === 0 ? <p>Tidak ada pesanan baru.</p> : (
          <table className="wed-table">
            <thead><tr><th>Customer</th><th>Tema</th><th>Dibuat</th></tr></thead>
            <tbody>
              {pending.map((o) => (
                <tr key={o.id}><td>{o.customer.email}</td><td>{o.themeId}</td><td>{o.createdAt.toLocaleDateString("id-ID")}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        <h3>Tetapkan tema ke customer</h3>
        <form action={assignAction} className="wed-form">
          <label>Customer
            <select name="customerId" required>
              {customers.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.email}</option>)}
            </select>
          </label>
          <label>Tema
            <select name="themeId" required>
              {themes.filter((t) => t.active).map((t) => <option key={t.themeId} value={t.themeId}>{t.themeId}</option>)}
            </select>
          </label>
          <button type="submit">Tetapkan</button>
        </form>
      </section>

      <section className="wed-card">
        <h2>Customer</h2>
        <table className="wed-table">
          <thead><tr><th>Email</th><th>Status</th><th /></tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>{c.email}</td>
                <td>{c.active ? "Aktif" : "Nonaktif"}</td>
                <td>
                  <form action={customerAction} style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="expectedVersion" value={c.version} />
                    <input type="hidden" name="action" value={c.active ? "deactivate" : "activate"} />
                    <button type="submit" className="wed-button">{c.active ? "Nonaktifkan" : "Aktifkan"}</button>
                  </form>
                  {c.active && (
                    <form action={customerAction} style={{ display: "inline" }}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="expectedVersion" value={c.version} />
                      <input type="hidden" name="action" value="reset-password" />
                      <button type="submit" className="wed-button">Reset sandi</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Buat akun customer baru</h3>
        <CreateCustomerForm action={createCustomerAction} />
      </section>
    </>
  );
}
