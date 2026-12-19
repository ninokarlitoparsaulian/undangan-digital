-- =====================================================================
-- Migrasi: pembayaran otomatis (Midtrans) diganti pesanan via WhatsApp
-- dengan konfirmasi pembayaran manual oleh admin.
-- Lihat README bagian "Migrasi pesanan manual" untuk urutan lengkapnya.
-- =====================================================================

-- Paket default untuk pemesanan. Ubah harga di tabel products bila perlu.
INSERT INTO products (id, name, description, price, active, "sortOrder", "createdAt", "updatedAt")
VALUES ('paket-standar', 'Paket Standar',
        'Undangan digital dengan template pilihan, daftar tamu, RSVP, dan ucapan.',
        99000, true, 1, now(), now())
ON CONFLICT (id) DO NOTHING;

-- Pengaturan toko (satu baris). Isi whatsapp_number lewat panel admin: /admin/settings.
INSERT INTO site_settings (id, whatsapp_number, business_name, default_whatsapp_message, support_message, updated_at)
VALUES ('singleton', '', 'TemuHari',
        'Halo, saya ingin memesan undangan digital.',
        'Halo, saya butuh bantuan terkait pesanan saya.', now())
ON CONFLICT (id) DO NOTHING;

-- Pembelian PAID lama menjadi pesanan PAID, supaya pelanggan lama tetap punya akses.
INSERT INTO orders (id, user_id, template_id, product_id, order_number, customer_name, customer_phone,
                    customer_email, total_amount, status, payment_method, payment_notes,
                    confirmed_at, created_at, updated_at)
SELECT l.id, l."userId", l."templateId", 'paket-standar',
       'TH-LEGACY-' || upper(left(l.id, 8)),
       l."userName", '', l."userEmail", l.amount, 'PAID'::"OrderStatus",
       'Midtrans (sebelum migrasi)', 'Dipindahkan dari sistem pembayaran lama.',
       COALESCE(l."purchasedAt", l."createdAt"), l."createdAt", now()
FROM migration_backup.legacy_paid_purchases l
ON CONFLICT (id) DO NOTHING;

INSERT INTO order_status_history (id, order_id, old_status, new_status, changed_by, notes, created_at)
SELECT 'hist-' || l.id, l.id, NULL, 'PAID'::"OrderStatus", NULL,
       'Dipindahkan dari sistem pembayaran lama.', COALESCE(l."purchasedAt", l."createdAt")
FROM migration_backup.legacy_paid_purchases l
ON CONFLICT (id) DO NOTHING;

-- Row Level Security: tabel pesanan tidak bisa diakses lewat API publik Supabase (anon/authenticated).
-- Aplikasi memakai koneksi Prisma (role postgres) di server, yang tetap bisa membaca dan menulis.
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;


