import { galleryMedia } from './gallery-media';
import type { ThemeContent } from './contract';

/** One visibility rule for demo and LIVE across all six theme renderers. */
export function sectionPresence(content: ThemeContent) {
  return {
    welcome: Boolean(content.welcome?.trim()),
    prayer: Boolean(content.prayer?.trim() || content.verse?.text?.trim() || content.verse?.translation?.trim() || content.verse?.source?.trim()),
    gallery: galleryMedia(content).length > 0,
    story: Boolean(content.story.trim()),
    gift: Boolean(content.gift.account.trim()),
  };
}
