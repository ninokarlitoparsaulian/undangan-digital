import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const templates = [
  { name: "The Ivory Affair", slug: "the-ivory-affair", category: "Elegan", price: 149000, description: "Nuansa ivory yang lembut, tipografi klasik, dan detail floral untuk perayaan yang anggun.", previewImage: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85", featured: true },
  { name: "Garden of Love", slug: "garden-of-love", category: "Floral", price: 129000, description: "Terinspirasi dari taman yang sedang mekar. Hangat, romantis, dan penuh sentuhan alam.", previewImage: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=85", featured: true },
  { name: "Modern Muse", slug: "modern-muse", category: "Minimalis", price: 99000, description: "Tata letak bersih dan modern untuk pasangan yang menyukai kesederhanaan.", previewImage: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=85", featured: false },
  { name: "Golden Heritage", slug: "golden-heritage", category: "Tradisional", price: 179000, description: "Perpaduan ornamen tradisional dan kemewahan modern yang berkarakter.", previewImage: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1000&q=85", featured: true },
  { name: "Sage & Serenity", slug: "sage-serenity", category: "Floral", price: 119000, description: "Palet sage green dan elemen organik untuk suasana yang tenang dan intim.", previewImage: "https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=1000&q=85", featured: false },
  { name: "Noir Élégance", slug: "noir-elegance", category: "Elegan", price: 159000, description: "Tampilan editorial yang tegas, sophisticated, dan tak lekang oleh waktu.", previewImage: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1000&q=85", featured: false },
];

const backdropPackages = [
  { slug: "backdrop-akad-resepsi", name: "Backdrop Akad & Resepsi", category: "Wedding", sortOrder: 1, instagramPost: "DgHqdsbAnCC", description: "Backdrop pelaminan dan dekorasi untuk akad nikah maupun resepsi, intimate wedding hingga acara di rumah." },
  { slug: "backdrop-lamaran", name: "Backdrop Lamaran / Engagement", category: "Engagement", sortOrder: 2, instagramPost: "DfO4jRuAM91", description: "Dekorasi lamaran dan tunangan dengan rangkaian bunga, standing flower, dan nama pasangan." },
  { slug: "backdrop-intimate-wedding", name: "Intimate Wedding", category: "Wedding", sortOrder: 3, instagramPost: "Df9hLYwAR4q", description: "Konsep sederhana dan hangat untuk akad atau resepsi kecil bersama keluarga terdekat." },
  { slug: "backdrop-ulang-tahun", name: "Ulang Tahun & Sweet 17", category: "Birthday", sortOrder: 4, instagramPost: "DgFSOYLAKsO", description: "Backdrop ulang tahun dengan balon, bunga, dan nama yang berulang tahun." },
  { slug: "backdrop-tasyakuran", name: "Tasyakuran, Aqiqah & Acara Keluarga", category: "Tasyakuran", sortOrder: 5, instagramPost: null, description: "Dekorasi untuk tasyakuran, aqiqah, khitanan, dan acara keluarga lainnya." },
  { slug: "backdrop-custom", name: "Custom / Corporate", category: "Custom", sortOrder: 6, instagramPost: null, description: "Desain sesuai tema acaramu, termasuk acara kantor dan corporate. Ceritakan idenya di catatan pesanan." },
];

// Paket default untuk pemesanan. Harga bisa diubah admin langsung di database (products.price).
// Nilai awal diambil dari harga template termurah yang sudah ada.
const products = [
  { id: "paket-standar", name: "Paket Standar", description: "Undangan digital dengan template pilihan, daftar tamu, RSVP, dan ucapan.", price: 99000, active: true, sortOrder: 1 },
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({ where: { id: product.id }, update: {}, create: product });
  }
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton", whatsappNumber: process.env.WHATSAPP_NUMBER ?? "" },
  });
  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: { ...template, status: "PUBLISHED" },
      create: { ...template, status: "PUBLISHED" },
    });
  }
  for (const item of backdropPackages) {
    await prisma.backdropPackage.upsert({ where: { slug: item.slug }, update: item, create: item });
  }
  console.log(`Seeded ${templates.length} templates, ${backdropPackages.length} backdrop packages, ${products.length} order package, and site settings.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => prisma.$disconnect());
