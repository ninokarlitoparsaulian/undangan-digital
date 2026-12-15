// Maps each media id in an invitation to a URL the theme can render.
// The cover follows the same rule as the theme: the chosen cover, else the first portrait that is not a couple photo.
type Item = { id: string; kind: string };
type Content = { media: Item[]; coverPhoto?: string; bridePhoto?: string; groomPhoto?: string };

export const DEMO_COVER_MEDIA_ID = "606f8c13-26ae-4c23-8f08-48b4878b97cc";

export function mediaMap(content: Content, urlFor: (id: string) => string) {
  const map: Record<string, string> = Object.fromEntries(content.media.map((item) => [item.id, urlFor(item.id)]));
  const cover = content.media.find((item) => item.kind === "PHOTO" && item.id === content.coverPhoto)
    ?? content.media.find((item) => item.kind === "PHOTO" && item.id !== content.bridePhoto && item.id !== content.groomPhoto);
  if (cover) map[DEMO_COVER_MEDIA_ID] = map[cover.id];
  return map;
}
