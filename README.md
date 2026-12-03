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
