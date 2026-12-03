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

async function main() {
  for (const template of templates) {
    await prisma.template.upsert({
      where: { slug: template.slug },
      update: { ...template, status: "PUBLISHED" },
      create: { ...template, status: "PUBLISHED" },
    });
  }
  console.log(`Seeded ${templates.length} TemuHari templates.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => prisma.$disconnect());
