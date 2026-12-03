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
3. Payment: Midtrans Snap + verifikasi webhook server-side.
4. Editor undangan: data mempelai, tanggal, lokasi, galeri, musik, tema.
5. Media upload: Cloudinary atau object storage.
6. Guest list, RSVP, ucapan, QR code, dan analytics.
7. Admin CMS untuk mengelola template, harga, transaksi, dan pelanggan.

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

- No payment checkout or Midtrans webhook yet. Do not manually mark customer purchases as paid in production.
- No password reset, email verification, MFA, or rate limiting yet.
- Admin CMS and role-protected admin routes are not implemented.
- Invitation editor and public RSVP UI are still being developed; the RSVP API is not a substitute for a complete public guest experience.
- Configure backups, database migrations, monitoring, secure secrets, and abuse protection before launch.
- Review privacy policy, terms, and consent for guest contact data before collecting real customer information.
