import type { ReactNode } from 'react';
import { VelvetRoseArt } from './rose-art';

/** Art-only, inert scene unique to velvet-rose. Every motif loops independently. */
const artwork: Record<'butterfly' | 'petal' | 'flower' | 'star', ReactNode> = {
  "butterfly": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M31 32C24 13 12 8 6 19c-4 10 6 20 18 20-12 4-13 14-4 17 7 2 11-10 12-20Z" fill="currentColor" fillOpacity=".36"/><path d="M33 32c7-19 19-24 25-13 4 10-6 20-18 20 12 4 13 14 4 17-7 2-11-10-12-20Z" fill="currentColor" fillOpacity=".28"/><path d="M32 26v25M30 27l-6-9M34 27l6-9"/></svg>,
  "petal": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false"><path d="M9 54C-2 25 16 5 55 9 61 40 36 63 9 54Z" fill="currentColor" fillOpacity=".38"/><path d="M10 55 53 13"/></svg>,
  "flower": <svg viewBox="0 0 64 64" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false"><g fill="currentColor" fillOpacity=".36"><ellipse cx="32" cy="18" rx="8" ry="13"/><ellipse cx="32" cy="46" rx="8" ry="13"/><ellipse cx="18" cy="32" rx="13" ry="8"/><ellipse cx="46" cy="32" rx="13" ry="8"/></g><circle cx="32" cy="32" r="6" fill="currentColor" fillOpacity=".8"/></svg>,
  "star": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden="true" focusable="false"><path d="m32 5 6.5 20.5L59 32l-20.5 6.5L32 59l-6.5-20.5L5 32l20.5-6.5Z" fill="currentColor" fillOpacity=".62"/><circle cx="32" cy="32" r="4" fill="currentColor"/></svg>,
};
const motifs = ["butterfly","petal","flower","star","butterfly","petal","flower","star","butterfly","petal","flower","star","butterfly","petal","flower","star","butterfly","petal","flower","star","butterfly","petal","flower","star","butterfly","petal","star","butterfly","petal","star","petal","petal","petal","petal"] as const;

export function VelvetAtmosphere({ chapter }: { chapter?: string } = {}) {
  // Slightly different decorative cast for every chapter; cover retains all its motifs.
  const offsets: Record<string, number> = {"salam":0,"mempelai":6,"acara":12,"galeri":18,"kisah":23,"doa":27,"ucapan":9,"hadiah":15,"penutup":20};
  const selectedMotifs = chapter
    ? Array.from({ length: 16 }, (_, index) => motifs[(index + (offsets[chapter] ?? 0)) % motifs.length])
    : motifs;
  return <div className={chapter ? 'theme-atmosphere theme-atmosphere--section' : 'theme-atmosphere'}
    data-chapter={chapter} aria-hidden="true">
    {selectedMotifs.map((motif, index) =>
      <span className={'theme-atmosphere-item theme-atmosphere-item--' + motif} key={index}>
        {artwork[motif]}
      </span>
    )}
    <VelvetRoseArt />
  </div>;
}
