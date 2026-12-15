import type { ReactNode } from 'react';

/** Art-only, inert scene unique to ivory-studio. Every motif loops independently. */
const artwork: Record<'orbit' | 'diamond' | 'paper' | 'glint', ReactNode> = {
  "orbit": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="22"/><ellipse cx="32" cy="32" rx="9" ry="25" transform="rotate(45 32 32)"/><circle cx="47" cy="16" r="3" fill="currentColor"/></svg>,
  "diamond": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><rect x="15" y="15" width="34" height="34" transform="rotate(45 32 32)"/><path d="m32 13 19 19-19 19-19-19"/></svg>,
  "paper": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" focusable="false"><path d="M10 5h32l13 13v41H10Z" fill="currentColor" fillOpacity=".16"/><path d="M42 5v14h13M17 30h28M17 38h20M17 46h26"/></svg>,
  "glint": <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false"><path d="m32 4 4 24 24 4-24 4-4 24-4-24L4 32l24-4Z" fill="currentColor" fillOpacity=".42"/></svg>,
};
const motifs = ["orbit","diamond","paper","glint","orbit","diamond","paper","glint","orbit","diamond","paper","glint","orbit","diamond","paper","glint","orbit","diamond","paper","glint","orbit","diamond","paper","glint","orbit","diamond","glint","orbit","diamond","glint"] as const;

export function IvoryAtmosphere({ chapter }: { chapter?: string } = {}) {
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
