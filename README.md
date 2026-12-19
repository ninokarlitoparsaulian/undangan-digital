# TemuHari — Marketplace Undangan Digital

TemuHari adalah marketplace template undangan digital berbasis Next.js 15, TypeScript, Prisma, dan PostgreSQL (Supabase). Pelanggan dapat membuat akun, memesan template melalui WhatsApp, membayar dengan transfer manual, lalu menggunakan pembelian yang telah diverifikasi admin untuk membuat satu undangan.

## Fitur yang sudah ada

- Landing page responsif, katalog template, pencarian, filter kategori, dan preview.
- Registrasi, login, logout, serta session cookie HTTP-only.
- Dashboard pelanggan untuk pesanan, template yang dimiliki, undangan, RSVP, ucapan, dan pesanan backdrop.
- Checkout transfer bank manual dengan pesan WhatsApp yang sudah diisi.
- Panel admin untuk verifikasi pembayaran template dan pengelolaan pesanan backdrop.
- Satu pembelian lunas hanya dapat digunakan untuk membuat satu undangan.
- Editor undangan, halaman undangan publik, daftar tamu, RSVP, dan moderasi ucapan.
- Prisma ORM dengan PostgreSQL/Supabase dan seed katalog demo.
- GitHub Actions untuk validasi schema Prisma dan build Next.js.

## Jalankan lokal

Persyaratan: Node.js 20.9+.

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Pekerjaan lanjutan

1. Inisialisasi dan verifikasi database Supabase untuk environment deployment.
2. Menghubungkan upload foto ke Cloudinary atau object storage.
3. Menambahkan fitur pemulihan password, verifikasi email, rate limiting, dan perlindungan abuse.
4. Menambahkan CMS admin yang lebih lengkap untuk katalog template, harga, pelanggan, dan konten.
5. Menyiapkan domain produksi, kebijakan privasi, syarat layanan, backup, monitoring, dan pengujian end-to-end.

## Model akses template

Template merupakan aset katalog milik platform. Pembelian membuat entitlement untuk akun pembeli. Satu template dapat dijual ke banyak pembeli, sedangkan setiap pembeli hanya dapat membuat undangan menggunakan template yang telah dimilikinya. Validasi entitlement wajib dilakukan di server, bukan hanya di UI.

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

The seed command creates six published demo templates. It does not create paid purchases; a customer must have a `PAID` TemplatePurchase row before the create-invitation flow allows that template.

## Current limitations and production checklist

- Pembayaran template diverifikasi manual oleh admin. Jangan tandai pesanan lunas sebelum bukti transfer diperiksa.
- No password reset, email verification, MFA, or rate limiting yet.
- Admin saat ini memiliki halaman verifikasi pesanan template dan pengelolaan pesanan backdrop; CMS katalog template dan pelanggan yang lengkap masih perlu dibuat.
- Photo upload is not connected yet; the cover photo field accepts an image URL.
- Configure backups, database migrations, monitoring, secure secrets, rate limiting, and abuse protection before launch.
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


## Payments (manual bank transfer + WhatsApp)

Flow: catalog → `/beli/[slug]` (login required) → `POST /api/checkout` creates a purchase and a manual-payment record → customer is redirected to WhatsApp with the order details prefilled → customer sends the message, receives bank-transfer instructions, and sends transfer proof to admin → admin verifies the transfer at `/admin/pesanan` and marks the order as paid → the customer can create one invitation from that purchase.

- Set `NEXT_PUBLIC_WHATSAPP_ADMIN` to the admin WhatsApp number in international format, digits only (for Indonesia, start with `62`).
- Set `AUTH_SECRET`, `AUTH_URL`, `DATABASE_URL`, and `DIRECT_URL` in the hosting environment.
- The WhatsApp link only opens a prefilled message. The customer must tap Send; the app does not send messages or verify bank transfers automatically.
- Admin access is checked against the user's database role. Only an admin can mark a purchase as paid.
- One paid purchase can create one invitation. A separate purchase is required for each additional invitation, including when reusing the same template.

## Backdrop booking (partner: Mumtaz Project)

TemuHari partners with Mumtaz Project (@mumtazproject_backdrop, Jabodetabek) for backdrops and decoration.

- `/backdrop`: portfolio packages (Instagram post embeds, no images are copied) and a booking form. Login is optional. After submitting, the customer gets an order code and is sent to Mumtaz Project's WhatsApp with the order details prefilled. No payment happens on the site; price and availability are confirmed on WhatsApp.
- From an invitation's manage page, "Pesan backdrop" opens the form with the date and venue prefilled.
- `/dashboard` lists the signed-in customer's backdrop orders and status.
- `/admin/backdrop` (role `ADMIN`): list orders, change status (Baru → Sudah dihubungi → Terkonfirmasi → Selesai / Dibatalkan) and keep an internal note.
- Packages live in the `BackdropPackage` table (seeded by `npm run db:seed`). Set `startingPrice` to show "Mulai Rp…", otherwise the card shows "Harga via konsultasi". Edit with `npm run db:studio`.
- Partner WhatsApp defaults to 6282213403152; override with `NEXT_PUBLIC_BACKDROP_WHATSAPP`.
- This adds tables: run `npx prisma db push` and `npm run db:seed` after deploying. To make a user admin: `update "User" set role='ADMIN' where email='...'`.
