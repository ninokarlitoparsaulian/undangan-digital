# TemuHari — Marketplace Undangan Digital

TemuHari adalah fondasi marketplace template undangan digital. Pembeli nantinya dapat membeli template, mengisi detail acara, mengunggah foto, mempublikasikan undangan, lalu membagikan tautan kepada tamu.

## Fitur yang sudah ada

- Landing page responsif dan katalog template demo.
- Pencarian dan filter kategori.
- Preview template dan favorit lokal (state browser).
- Halaman undangan publik demo di `/i/[slug]`.
- Konfigurasi Next.js, TypeScript, Tailwind CSS, dan environment example.

## Jalankan lokal

Persyaratan: Node.js 20.9+.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Tahap pengembangan berikutnya

1. PostgreSQL + Prisma: users, templates, purchases, invitations, guests, RSVPs.
2. Auth.js: registrasi, login, role admin/customer.
3. Pemesanan via WhatsApp dengan konfirmasi pembayaran manual oleh admin (sudah berjalan, lihat bagian "Pemesanan via WhatsApp").
4. Editor undangan: data mempelai, tanggal, lokasi, galeri, musik, tema.
5. Media upload: Cloudinary atau object storage.
6. Guest list, RSVP, ucapan, QR code, dan analytics.
7. Admin CMS untuk mengelola template, harga, transaksi, dan pelanggan.

## Model akses template

Template merupakan aset katalog milik platform. Pesanan yang pembayarannya sudah dikonfirmasi admin (status `PAID`, `IN_PROGRESS`, atau `COMPLETED`) memberi akses membuat undangan untuk akun pemesan. Satu template dapat dijual ke banyak pembeli, sedangkan setiap pembeli hanya dapat membuat undangan menggunakan template yang telah dimilikinya. Validasi entitlement wajib dilakukan di server, bukan hanya di UI.

## Environment

Salin `.env.example` menjadi `.env.local` dan isi kredensial setelah layanan backend diintegrasikan. Jangan commit secret ke Git.

## Catatan

Katalog dan halaman undangan saat ini menggunakan data demo. Tombol transaksi, autentikasi, penyimpanan, RSVP, dan pembayaran belum terhubung ke backend. Jangan gunakan untuk transaksi produksi sebelum integrasi dan pengujian keamanan selesai.


## Authentication and customer workspace

Implemented customer registration, login, logout, signed HTTP-only session cookie, and protected dashboard pages.

- `/daftar`: customer registration (password hashed with bcrypt).
- `/masuk`: login.
- `/dashboard`: protected customer dashboard.
- `/dashboard/undangan/baru`: create an invitation draft from a template already purchased.
- `/koleksi`: list purchased templates.
- `POST /api/invitations`: server-side ownership check before creating a draft.
- `GET /api/templates/owned`: return templates owned by the signed-in user.

## Database setup

1. Create a PostgreSQL database.
2. Copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` to your PostgreSQL connection string.
4. Set `AUTH_SECRET` to a cryptographically random value of at least 32 characters.
5. Install dependencies and generate the Prisma client:

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

The seed command creates six published demo templates, one order package, and the site settings row. It does not create orders; a customer needs an order with status `PAID`, `IN_PROGRESS`, or `COMPLETED` before the create-invitation flow allows that template.

## Current limitations and production checklist

- Only admins can mark an order as paid. Do it only after the transfer is verified, because it activates the customer's invitation access.
- No password reset, email verification, MFA, or rate limiting yet.
- Admin CMS and role-protected admin routes are not implemented.
- Photo upload is not connected yet; the cover photo field accepts an image URL.
- Configure backups, database migrations, monitoring, secure secrets, and abuse protection before launch.
- Review privacy policy, terms, and consent for guest contact data before collecting real customer information.


## Connect Supabase PostgreSQL

The Prisma datasource reads two environment variables:

- `DATABASE_URL`: Supabase Transaction Pooler URL (port 6543) for the application runtime. Include `pgbouncer=true` and `connection_limit=1`.
- `DIRECT_URL`: Supabase Session Pooler URL (port 5432) for Prisma schema operations. The Prisma datasource uses this as `directUrl`.

In Supabase, open **Connect** and choose the connection string URI. For a Transaction Pooler connection, use the URI shown by Supabase (the username commonly includes `postgres.[project-ref]`). For schema operations, select Session Pooler if a direct database connection is unavailable on your network. Do not guess the pooler hostname; copy it from your project's Connect panel.

Create a local `.env` or `.env.local` file (never commit it) and set:

```env
DATABASE_URL="postgresql://...:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://...:5432/postgres"
AUTH_SECRET="a-long-random-secret-with-at-least-32-characters"
```

Replace both connection strings with the exact values from Supabase and URL-encode special characters in the database password if needed.

Then run:

```bash
npm install
npx prisma validate
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

If Supabase displays a direct connection URL and your network supports it, that may be used for `DIRECT_URL`. Otherwise use the Session Pooler URI. Never expose database URLs or passwords in screenshots, commits, browser code, or chat messages.


## Invitation editor, guests, RSVP, and wishes

- `/dashboard/undangan/[id]`: edit event details (couple, parents, ceremony/reception time, venue, Google Maps link, greeting, story, cover photo URL), publish or unpublish, delete.
- Guest list: add guests in bulk (one per line, optional WhatsApp number after a comma). Each guest gets a personal link `/i/[slug]?to=[token]` that shows their name and an RSVP form; the dashboard can copy the link or open WhatsApp with a ready message. RSVP totals are shown per invitation.
- Wishes (ucapan & doa): guests post from the public page, messages stay hidden until the owner approves them in the dashboard.
- `/i/[slug]` now reads from the database. Drafts return 404 to everyone except the owner, who sees a preview banner. RSVP and wishes are only accepted for published invitations.
- API: `PATCH/DELETE /api/invitations/[id]`, `POST /api/invitations/[id]/guests`, `DELETE /api/invitations/[id]/guests/[guestId]`, `PATCH/DELETE /api/invitations/[id]/guestbook/[entryId]`, `POST /api/guestbook`. Every owner route checks ownership on the server.


## Pemesanan via WhatsApp

Tidak ada gateway pembayaran otomatis. Semua pesanan dan komunikasi pembayaran dilakukan lewat WhatsApp.

Alur:
1. Pelanggan melihat katalog, membuka preview, lalu memilih template di `/beli/[slug]` (wajib login).
2. Pelanggan memilih paket, mengisi nama dan nomor WhatsApp, lalu menekan **Pesan via WhatsApp**.
3. `POST /api/orders` membuat pesanan `PENDING` dengan nomor order (misalnya `TH-LQ4X2M-A1B2`) dan riwayat status.
4. Browser diarahkan ke `https://wa.me/NOMOR?text=PESAN_TERENKODE`. Pesan berisi template, paket, harga, nama, dan email pelanggan.
5. Admin menghubungi pelanggan, mengirim instruksi pembayaran, lalu memeriksa pembayaran secara manual.
6. Admin membuka `/admin/orders/[id]`, mengisi metode pembayaran dan referensi, lalu menekan **Tandai sudah dibayar**. Ini mencatat admin yang mengonfirmasi dan waktu konfirmasi, serta mengaktifkan akses membuat undangan.
7. Pelanggan melihat status di `/dashboard/pesanan` dan membuat undangan dari sana.

Status pesanan: `PENDING`, `CONTACTED`, `WAITING_PAYMENT`, `PAID`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`. Hanya `PAID`, `IN_PROGRESS`, dan `COMPLETED` yang memberi akses.

Keamanan:
- Pelanggan hanya bisa membuat pesanan baru dengan status `PENDING`. Tidak ada endpoint yang mengizinkan pelanggan mengubah status atau data pembayaran.
- `PATCH /api/admin/orders/[id]` dan `PUT /api/admin/settings` memeriksa role `ADMIN` di database pada setiap permintaan.
- Tabel `products`, `orders`, `order_status_history`, dan `site_settings` memakai RLS tanpa kebijakan, sehingga tidak bisa diakses lewat API publik Supabase.

Pengaturan (`/admin/settings`):
- Nomor WhatsApp admin. Jika kosong, env `WHATSAPP_NUMBER` dipakai sebagai cadangan. Jika keduanya kosong, pemesanan dinonaktifkan.
- Nama usaha, pesan pembuka order, dan pesan bantuan pelanggan.

Paket (`products`) saat ini diatur lewat database atau Prisma Studio (`npm run db:studio`). Harga pesanan diambil dari paket yang dipilih, bukan dari input pelanggan.

### Migrasi pesanan manual (dari Midtrans)

Status: sudah dijalankan di database Supabase proyek `ninokarlitoparsaulian's` (`oqyvgxpbjjuehqnwrduf`). Tabel `Payment` dan `TemplatePurchase` dihapus, tabel `products`, `orders`, `order_status_history`, dan `site_settings` dibuat dengan RLS, dan paket awal `paket-standar` ditambahkan. Pada saat migrasi tidak ada data pembelian, jadi tidak ada yang perlu dipindahkan.

Untuk database lain yang masih memakai skema lama:
1. Jalankan `prisma/sql/01-backup-legacy-purchases.sql` untuk menyalin pembelian PAID ke skema `migration_backup`.
2. Jalankan `prisma/sql/02-after-db-push.sql` setelah skema baru tersedia.
3. Setelah data dicek, hapus cadangan dengan `prisma/sql/03-cleanup-legacy-backup.sql`.

Jangan jalankan `npx prisma db push --accept-data-loss` di database yang berisi tabel di luar skema ini. Perintah itu menghapus tabel yang tidak ada di `schema.prisma`.

Setelah itu isi nomor WhatsApp admin di `/admin/settings`.

## Backdrop booking (partner: Mumtaz Project)

TemuHari partners with Mumtaz Project (@mumtazproject_backdrop, Jabodetabek) for backdrops and decoration.

- `/backdrop`: portfolio packages (Instagram post embeds, no images are copied) and a booking form. Login is optional. After submitting, the customer gets an order code and is sent to Mumtaz Project's WhatsApp with the order details prefilled. No payment happens on the site; price and availability are confirmed on WhatsApp.
- From an invitation's manage page, "Pesan backdrop" opens the form with the date and venue prefilled.
- `/dashboard` lists the signed-in customer's backdrop orders and status.
- `/admin/backdrop` (role `ADMIN`): list orders, change status (Baru → Sudah dihubungi → Terkonfirmasi → Selesai / Dibatalkan) and keep an internal note.
- Packages live in the `BackdropPackage` table (seeded by `npm run db:seed`). Set `startingPrice` to show "Mulai Rp…", otherwise the card shows "Harga via konsultasi". Edit with `npm run db:studio`.
- Partner WhatsApp defaults to 6282213403152; override with `NEXT_PUBLIC_BACKDROP_WHATSAPP`.
- This adds tables: run `npx prisma db push` and `npm run db:seed` after deploying. To make a user admin: `update "User" set role='ADMIN' where email='...'`.
