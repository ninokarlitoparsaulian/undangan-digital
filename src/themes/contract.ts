import { z } from 'zod';
import { invitationLimits as limits } from '@/lib/wedding/invitation-limits';

const shortText = z.string().trim().max(120);
const googleMapsUrl = z.string().trim().max(2048).refine(value => {
  if (!value) return true;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    const host = url.hostname;
    if (host === 'maps.app.goo.gl') return url.pathname.length > 1;
    if (host === 'goo.gl') return url.pathname.startsWith('/maps/');
    if (['maps.google.com', 'maps.google.co.id'].includes(host)) return true;
    return ['google.com', 'www.google.com', 'google.co.id', 'www.google.co.id'].includes(host)
      && (url.pathname === '/maps' || url.pathname.startsWith('/maps/'));
  } catch {
    return false;
  }
}, 'Gunakan tautan HTTPS Google Maps yang valid.').optional();

const event = z.strictObject({
  title: shortText,
  date: z.string().trim().pipe(z.union([z.iso.date(), z.literal('')])),
  time: z.string().trim().pipe(z.union([z.iso.time({ precision: -1 }), z.literal('')])),
  venue: shortText,
  address: z.string().trim().max(300),
  mapsUrl: googleMapsUrl,
});

const mediaReference = z.strictObject({ id: z.uuid(), kind: z.enum(['PHOTO', 'VIDEO']) });
const family = z.strictObject({
  brideFather: shortText.default(''),
  brideMother: shortText.default(''),
  brideChildOrder: shortText.default(''),
  groomFather: shortText.default(''),
  groomMother: shortText.default(''),
  groomChildOrder: shortText.default(''),
}).default({ brideFather: '', brideMother: '', brideChildOrder: '', groomFather: '', groomMother: '', groomChildOrder: '' });

export const draftContent = z.strictObject({
  bride: shortText,
  groom: shortText,
  family,
  welcome: z.string().trim().max(1500).optional(),
  prayer: z.string().trim().max(1500).optional(),
  verse: z.strictObject({
    text: z.string().trim().max(1600),
    translation: z.string().trim().max(2000),
    source: z.string().trim().max(150),
  }).optional(),
  groomPhoto: z.uuid().optional(),
  bridePhoto: z.uuid().optional(),
  coverPhoto: z.uuid().optional(),
  events: z.array(event).min(1).max(limits.events)
    // A blank optional second event is not an event; preserve partial entries for validation.
    .transform(events => events.filter((item, index) => index === 0 || Object.values(item).some(Boolean))),
  story: z.string().trim().max(3000),
  gift: z.strictObject({ bank: shortText, account: shortText, holder: shortText }),
  media: z.array(mediaReference).max(limits.photos + limits.videos),
}).superRefine((value, context) => {
  const photos = value.media.filter(item => item.kind === 'PHOTO');
  const videos = value.media.filter(item => item.kind === 'VIDEO');
  const roles = new Set([value.coverPhoto, value.groomPhoto, value.bridePhoto]);
  const gallery = photos.filter(item => !roles.has(item.id));
  if (photos.length > limits.photos || videos.length > limits.videos || gallery.length > limits.galleryPhotos) {
    context.addIssue({ code: 'custom', path: ['media'], message: 'Kuota media maksimal 13 foto (termasuk 10 galeri) dan 1 video.' });
  }
});

export const themeContent = draftContent.superRefine((value, context) => {
  if (!value.bride || !value.groom) {
    context.addIssue({ code: 'custom', message: 'Isi nama kedua mempelai.' });
  }
  if (!value.family.brideFather || !value.family.brideMother || !value.family.groomFather || !value.family.groomMother) {
    context.addIssue({ code: 'custom', message: 'Lengkapi nama orang tua kedua mempelai.' });
  }
  for (const [index, item] of value.events.entries()) {
    if (!item.title || !item.date || !item.time || !item.venue || !item.address) {
      context.addIssue({ code: 'custom', message: `Lengkapi detail acara ${index + 1}.` });
    }
  }
  if (value.verse && Object.values(value.verse).some(Boolean) && !Object.values(value.verse).every(Boolean)) {
    context.addIssue({ code: 'custom', message: 'Lengkapi teks, makna/terjemahan, dan sumber ayat atau kutipan.' });
  }
  const giftFields = Object.values(value.gift);
  if (giftFields.some(Boolean) && !giftFields.every(Boolean)) {
    context.addIssue({ code: 'custom', message: 'Lengkapi seluruh detail rekening hadiah.' });
  }
});

export type ThemeContent = z.infer<typeof themeContent>;

export const blankEvent: ThemeContent['events'][number] = { title: '', date: '', time: '', venue: '', address: '', mapsUrl: '' };
