import type { ReactNode } from 'react';

/** Art-only, inert scene unique to azura. Every motif loops independently. */
const artwork: Record<'bird' | 'bubble' | 'wave' | 'star', ReactNode> = {
  "bird": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M3 36Q17 16 32 34Q46 12 61 29Q49 27 35 47Q28 36 18 39Q8 39 3 36Z" fill="currentColor" fillOpacity=".36"/><path d="M9 37Q24 23 33 38Q44 21 56 27"/></svg>,
  "bubble": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="24" fill="currentColor" fillOpacity=".09"/><path d="M17 28C18 18 23 15 32 13" strokeWidth="4" strokeLinecap="round" opacity=".6"/><circle cx="44" cy="46" r="4" fill="currentColor" fillOpacity=".38"/></svg>,
  "wave": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M3 27q8-11 16 0t16 0 16 0 10 0M3 39q8-11 16 0t16 0 16 0 10 0"/></svg>,
  "star": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden="true" focusable="false"><path d="m32 5 6.5 20.5L59 32l-20.5 6.5L32 59l-6.5-20.5L5 32l20.5-6.5Z" fill="currentColor" fillOpacity=".62"/><circle cx="32" cy="32" r="4" fill="currentColor"/></svg>,
};
const motifs = ["bird","bubble","wave","star","bird","bubble","wave","star","bird","bubble","wave","star","bird","bubble","wave","star","bird","bubble","wave","star","bird","bubble","wave","star","bird","bubble","wave","star","bird","bubble","wave","bubble","bubble","bubble"] as const;

export function AzuraAtmosphere({ chapter }: { chapter?: string } = {}) {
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
