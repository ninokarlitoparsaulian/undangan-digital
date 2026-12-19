import { prisma } from "@/lib/prisma";

export const SETTINGS_ID = "singleton";

// Mengambil pengaturan toko. Baris dibuat otomatis dengan nilai default bila belum ada.
export async function getSiteSettings() {
  return prisma.siteSettings.upsert({
    where: { id: SETTINGS_ID },
    update: {},
    create: { id: SETTINGS_ID },
  });
}
