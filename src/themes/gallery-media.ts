import type { ThemeContent } from './contract';

export function galleryMedia(content: ThemeContent) {
  return content.media.filter(({ id, kind }) => kind !== 'PHOTO'
    || (id !== content.coverPhoto && id !== content.bridePhoto && id !== content.groomPhoto));
}
