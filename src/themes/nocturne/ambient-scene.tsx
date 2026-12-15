import type { ReactNode } from 'react';

/** Art-only, inert scene unique to nocturne. Every motif loops independently. */
const artwork: Record<'meteor' | 'star' | 'moon' | 'moth', ReactNode> = {
  "meteor": <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M3 74 48 29M10 77 44 43M21 70 47 45" strokeWidth="2" opacity=".6"/><path d="m55 5 6.5 19 19 6.5-19 6.5L55 56l-6.5-19L29 30.5l19.5-6.5Z" fill="currentColor" fillOpacity=".78" strokeWidth="1"/></svg>,
  "star": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden="true" focusable="false"><path d="m32 5 6.5 20.5L59 32l-20.5 6.5L32 59l-6.5-20.5L5 32l20.5-6.5Z" fill="currentColor" fillOpacity=".62"/><circle cx="32" cy="32" r="4" fill="currentColor"/></svg>,
  "moon": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false"><path d="M43 7A25 25 0 1 0 56 46 24 24 0 0 1 43 7Z" fill="currentColor" fillOpacity=".3"/></svg>,
  "moth": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false"><path d="M32 28C17 4 3 17 12 34c-10 12 2 24 20 7C50 58 62 46 52 34c9-17-5-30-20-6Z" fill="currentColor" fillOpacity=".29"/><path d="M32 21v30M26 18l6 8 6-8"/></svg>,
};
const motifs = ["meteor","star","moon","moth","meteor","star","moon","moth","meteor","star","moon","moth","meteor","star","moon","moth","meteor","star","moth","meteor","star","moth","meteor","star","meteor","star","meteor","star","meteor","star","star","star"] as const;

export function NocturneAtmosphere({ chapter }: { chapter?: string } = {}) {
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
  </div>;
}
