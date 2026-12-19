-- =====================================================================
-- Migrasi: pembayaran otomatis (Midtrans) diganti pesanan via WhatsApp
-- dengan konfirmasi pembayaran manual oleh admin.
-- Lihat README bagian "Migrasi pesanan manual" untuk urutan lengkapnya.
-- =====================================================================

-- Disimpan di skema terpisah agar tidak dihapus oleh prisma db push.
CREATE SCHEMA IF NOT EXISTS migration_backup;
CREATE TABLE IF NOT EXISTS migration_backup.legacy_paid_purchases AS
SELECT p.id, p."userId", p."templateId", p.amount, p."purchasedAt", p."createdAt",
       u.name AS "userName", u.email AS "userEmail"
FROM "TemplatePurchase" p
JOIN "User" u ON u.id = p."userId"
WHERE p.status = 'PAID';


