import type { ReactNode } from 'react';
import { resolveCoverImage } from './cover-image';
import { themeCatalog } from './catalog';
import { themeContent } from './contract';
import { InvitationMusicSource } from './music-source';
import type { InvitationProps } from './invitation';

export { themeCatalog };

type Definition = (typeof themeCatalog)[number] & { schema: typeof themeContent };
const themes = new Map<string, Definition>(themeCatalog.map(theme => [theme.id, { ...theme, schema: themeContent }]));
export function getTheme(id: string) { return themes.get(id); }

// Impor dinamis per tema: katalog tidak mengimpor JSX, motion, atau CSS tema lain.
const rendererLoaders = {
  botanical: () => import('./botanical').then(module => module.Botanical),
  nocturne: () => import('./nocturne').then(module => module.Nocturne),
  'velvet-rose': () => import('./velvet-rose').then(module => module.VelvetRose),
  'puspa-jawa': () => import('./puspa-jawa').then(module => module.PuspaJawa),
  'ivory-studio': () => import('./ivory-studio').then(module => module.IvoryStudio),
  azura: () => import('./azura').then(module => module.Azura),
  postmark: () => import('./postmark').then(module => module.Postmark),
  minangkala: () => import('./minangkala').then(module => module.Minangkala),
  'singgasana-minang': () => import('./singgasana-minang').then(module => module.SinggasanaMinang),
  'surat-cinta-klasik': () => import('./surat-cinta-klasik').then(module => module.SuratCintaKlasik),
} satisfies Record<(typeof themeCatalog)[number]['id'], () => Promise<(props: InvitationProps) => ReactNode>>;

const fallbackCovers: Partial<Record<string, string>> = {
  minangkala: '/storefront/demo-id-2026-minangkala-cover.svg?v=1',
  'singgasana-minang': '/storefront/singgasana-minang.svg',
  'surat-cinta-klasik': '/storefront/surat-cinta-klasik.svg?v=1',
};

export async function renderTheme(id: string, props: InvitationProps) {
  if (!Object.prototype.hasOwnProperty.call(rendererLoaders, id)) {
    throw new Error('Tema tidak ditemukan');
  }
  const load = rendererLoaders[id as keyof typeof rendererLoaders];
  const Renderer = await load();
  const cover = resolveCoverImage(props) ?? fallbackCovers[id] ?? `/storefront/${id}.webp`;
  const invitation = <Renderer {...props} />;
  return <div className="invitation-layout">
    <div className="invitation-desktop-photo" aria-hidden="true">
      {/* The same cover source as the invitation; no inline styles under CSP. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cover} alt="" />
    </div>
    <div className="invitation-column">{props.musicSrc
      ? <InvitationMusicSource src={props.musicSrc}>{invitation}</InvitationMusicSource>
      : invitation}</div>
  </div>;
}
