-- Stasiun hanya diturunkan dari kategori untuk alur mock dan tidak lagi
-- disimpan per item order. IF EXISTS menjaga migrasi tetap aman bila database
-- sudah diubah manual (database ini belum punya riwayat migrate / P3005).
ALTER TABLE "OrderItem" DROP COLUMN IF EXISTS "station";

DROP TYPE IF EXISTS "Station";
