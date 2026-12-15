# Wedding product port — arsitektur (Vercel + Supabase + Cloudflare R2)

Sumber: `mumix-platform` snapshot `a02b5404` (`apps/wedding`). Target: `undangan-digital`.

## Keputusan

| Komponen asal | Penggantian | Alasan |
|---|---|---|
| Fastify services (auth, invitation, order, media) | Next.js Route Handlers di Vercel | Satu runtime, satu deploy |
| Postgres multi-database | Supabase Postgres, satu database, schema `auth`, `invitation`, `order`, `media` | Hemat koneksi, migrasi Prisma tunggal |
| Redis cache `inv:{slug}` | Tabel cache + `unstable_cache` / revalidate Next.js | Tidak perlu Redis; invalidasi saat publish/expire |
| Redis sesi/rate limit | Tabel `auth.sessions` + rate limit di tabel `auth.rate_limits` (window per IP/akun) | Konsisten dengan Postgres |
| BullMQ queue | Tabel `media.jobs` (`FOR UPDATE SKIP LOCKED`) diproses oleh Vercel Cron route setiap menit | Tanpa worker terpisah |
| MinIO | Cloudflare R2 (S3-compatible, `@aws-sdk/client-s3`) | Kode S3 SDK tetap sama |
| Upload lewat server | Presigned PUT langsung ke R2 | Hindari batas body Vercel (4.5 MB) |
| sharp (foto) | sharp di Route Handler / Cron route (Node runtime) | sharp didukung Vercel |
| Transcode video | **Tidak ada transcode.** Video diterima apa adanya (MP4, ≤50 MiB), divalidasi header `ftyp`, disajikan lewat R2 | ffmpeg tidak tersedia di Vercel |
| Argon2 | `argon2` (native) atau `@node-rs/argon2` (prebuilt) | Vercel mendukung native binding |

## Batasan yang harus diterima

- Vercel Cron minimal 1 menit; job media diproses dalam batch kecil per invocation (`maxDuration` diatur).
- Video tidak dikompres ulang; ukuran dibatasi 50 MiB sesuai aturan wedding.
- Tidak ada worker long-running; semua pekerjaan berat dibatasi waktu.

## Aturan dari sumber yang dipertahankan

- Tema hanya mengatur UI/CSS/animasi; teks, harga, dan logika akses berasal dari data.
- Validasi entitlement dan lifecycle (`ASSIGNED` → `LIVE` → `EXPIRED`) dilakukan di server.
- Mutasi memakai versi (`expectedVersion`), konflik `409`, undangan kedaluwarsa `410`.
- Slug unik di database, validasi 3–60 karakter, daftar reservasi.

## Urutan fase

1. Fondasi: skema Prisma gabungan, koneksi Supabase, env, helper R2.
2. Auth (register, login, logout, reset sandi) + sesi di tabel.
3. Order + ketersediaan tema + pelanggan/admin.
4. Invitation: draft, publish, expire, RSVP, ucapan, cache.
5. Media: presigned upload R2, queue tabel, Cron, sharp.
6. Frontend tema dan editor (terbesar).
7. Tes, lalu deploy Vercel.
