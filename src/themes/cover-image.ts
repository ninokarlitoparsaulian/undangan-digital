import { DEMO_COVER_MEDIA_ID } from './demo-photo-ids';
import type { InvitationProps } from './invitation';

/** Prefer the selected customer cover; legacy invitations retain their gallery fallback. */
export function resolveCoverImage({ content, demoMedia, slug }: Pick<InvitationProps, 'content' | 'demoMedia' | 'slug'>): string | undefined {
  if (demoMedia) return demoMedia[DEMO_COVER_MEDIA_ID];
  if (!slug) return undefined;
  const photo = content.media.find(({ id, kind }) => kind === 'PHOTO' && id === content.coverPhoto)
    ?? content.media.find(({ id, kind }) => kind === 'PHOTO' && id !== content.bridePhoto && id !== content.groomPhoto);
  return photo ? `/api/media/${slug}/${photo.id}` : undefined;
}
