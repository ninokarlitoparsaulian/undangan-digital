import type { ReactNode } from 'react';

/** Art-only, inert scene unique to puspa-jawa. Every motif loops independently. */
const artwork: Record<'bird' | 'batik' | 'flower' | 'ember', ReactNode> = {
  "bird": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M3 36Q17 16 32 34Q46 12 61 29Q49 27 35 47Q28 36 18 39Q8 39 3 36Z" fill="currentColor" fillOpacity=".36"/><path d="M9 37Q24 23 33 38Q44 21 56 27"/></svg>,
  "batik": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><path d="m32 3 29 29-29 29L3 32Z" fill="currentColor" fillOpacity=".22"/><path d="m32 13 19 19-19 19-19-19ZM32 23l9 9-9 9-9-9Z"/></svg>,
  "flower": <svg viewBox="0 0 64 64" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false"><g fill="currentColor" fillOpacity=".36"><ellipse cx="32" cy="18" rx="8" ry="13"/><ellipse cx="32" cy="46" rx="8" ry="13"/><ellipse cx="18" cy="32" rx="13" ry="8"/><ellipse cx="46" cy="32" rx="13" ry="8"/></g><circle cx="32" cy="32" r="6" fill="currentColor" fillOpacity=".8"/></svg>,
  "ember": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false"><path d="M32 4C37 21 48 28 58 32 42 36 36 44 32 60 27 45 20 37 6 32 22 26 28 19 32 4Z" fill="currentColor" fillOpacity=".32"/></svg>,
};
const motifs = ["bird","batik","flower","ember","bird","batik","flower","ember","bird","batik","flower","ember","bird","batik","flower","ember","bird","batik","flower","ember","bird","batik","flower","ember","batik","flower","ember","batik","ember","batik","batik","batik"] as const;

export function JawaAtmosphere({ chapter }: { chapter?: string } = {}) {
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
