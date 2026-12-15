import { prisma } from "@/lib/prisma";
import { themePresentation } from "@/themes/presentation";
import { ApiError } from "./http";

// Labels, demo content and demo media come from the database, validated on every read.
export async function loadThemePresentation(themeId: string) {
  const row = await prisma.wedThemePresentation.findUnique({
    where: { themeId },
    select: {
      themeId: true, name: true, code: true, category: true, description: true,
      originalPrice: true, price: true, labels: true, demoContent: true, demoMedia: true,
      demoMusicId: true, demoWishes: true,
    },
  });
  if (!row) throw new ApiError(404, "THEME_NOT_FOUND", "Theme presentation is missing");
  const parsed = themePresentation.safeParse({
    theme: {
      id: row.themeId, name: row.name, code: row.code, category: row.category, description: row.description,
      originalPrice: row.originalPrice, price: row.price,
    },
    labels: row.labels,
    demoContent: row.demoContent,
    demoMusicId: row.demoMusicId,
    demoMedia: row.demoMedia,
    demoWishes: row.demoWishes,
  });
  if (!parsed.success) throw new ApiError(500, "THEME_PRESENTATION_INVALID", "Theme presentation is invalid");
  return parsed.data;
}
