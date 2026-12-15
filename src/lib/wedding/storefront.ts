import { prisma } from "@/lib/prisma";

// Orders are taken over WhatsApp directly; there is no payment gateway in the wedding flow.
const FALLBACK_NUMBER = "6280000000000"; // placeholder until the real number is configured

export function whatsappNumber() {
  const raw = process.env.NEXT_PUBLIC_WA_NUMBER ?? FALLBACK_NUMBER;
  return raw.replace(/\D/g, "");
}

export function whatsappLink(themeName?: string) {
  const text = themeName
    ? `Halo, saya ingin memesan undangan digital tema ${themeName}.`
    : "Halo, saya ingin bertanya tentang undangan digital.";
  return `https://wa.me/${whatsappNumber()}?text=${encodeURIComponent(text)}`;
}

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
}

// Only themes that admin has switched on, in display order.
export async function listActiveThemes() {
  const available = await prisma.wedThemeAvailability.findMany({ where: { active: true }, select: { themeId: true } });
  const ids = available.map((a) => a.themeId);
  if (ids.length === 0) return [];
  return prisma.wedThemePresentation.findMany({
    where: { themeId: { in: ids } },
    orderBy: { displayOrder: "asc" },
    select: { themeId: true, name: true, category: true, description: true, price: true, originalPrice: true },
  });
}
