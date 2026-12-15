import type { ReactNode } from 'react';
const motifs: Record<string, ReactNode> = {
  envelope: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="5" y="11" width="38" height="26" rx="2"/><path d="m5 12 19 16 19-16M5 36l14-13m24 13L29 23"/></svg>,
  stamp: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="10" y="5" width="28" height="38" rx="2" strokeDasharray="2 3"/><rect x="15" y="10" width="18" height="28"/><path d="m15 30 7-9 5 5 6-9"/></svg>,
  ink: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="20" cy="24" r="14"/><circle cx="20" cy="24" r="10"/><path d="M27 15q7 5 17 1M29 23q7 5 15 1M27 31q7 5 17 1"/></svg>,
  ribbon: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M24 24C4 25 3 8 13 11c6 2 11 13 11 13s5-11 11-13c10-3 9 14-11 13ZM24 24l-10 17m10-17 10 17"/></svg>,
};
const names = ['envelope','stamp','ink','ribbon'] as const;
const offsets: Record<string, number> = { salam:0,mempelai:1,acara:2,kisah:3,galeri:1,hadiah:2,ucapan:3,penutup:0 };
export function PostmarkAtmosphere({ chapter }: { chapter?: string } = {}) {
  const items = chapter ? Array.from({ length: 16 }, (_, i) => names[(i + (offsets[chapter] ?? 0)) % names.length]) : Array.from({ length: 32 }, (_, i) => names[i % names.length]);
  return <div className={chapter ? 'theme-atmosphere theme-atmosphere--section' : 'theme-atmosphere'} data-chapter={chapter} aria-hidden="true">
    {items.map((name,index) => <span key={index} className={'theme-atmosphere-item theme-atmosphere-item--' + name}>{motifs[name]}</span>)}
  </div>;
}
