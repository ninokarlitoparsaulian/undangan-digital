import type { ReactNode } from 'react';
import { SceneArt } from './scene-art';

const motifs: Record<string, ReactNode> = {
  leaf: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M7 40C2 15 21 5 42 6c-2 24-16 38-35 34Z"/><path d="M7 40 34 14M17 30l-3-11m13 1 11 1"/></svg>,
  bloom: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M24 23C5 5 4 24 15 27 1 37 18 45 24 31c7 14 23 6 10-4C45 24 43 5 24 23Z"/><circle cx="24" cy="27" r="4"/><path d="M24 31v12"/></svg>,
  bird: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 24q12-13 21 5 9-18 21-5M20 30l4 4 4-4"/></svg>,
  diamond: <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="m24 3 17 21-17 21L7 24 24 3Z"/><path d="m24 13 9 11-9 11-9-11 9-11Z"/><path d="M3 24h8m26 0h8M24 3v8m0 26v8"/></svg>,
  spark: <svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 3q2 19 21 21-19 2-21 21Q22 26 3 24 22 22 24 3Z"/></svg>,
};
const kinds = ['leaf','bloom','bird','diamond','spark'] as const;
const offset: Record<string, number> = { salam:0, mempelai:2, acara:4, kisah:1, galeri:3, hadiah:0, ucapan:2, penutup:4 };

export function MinangkalaAtmosphere({ chapter }: { chapter?: string } = {}) {
  const items = chapter ? Array.from({ length: 16 }, (_, i) => kinds[(i + (offset[chapter] ?? 0)) % kinds.length]) : Array.from({ length: 24 }, (_, i) => kinds[i % kinds.length]);
  return <div className={chapter ? 'theme-atmosphere theme-atmosphere--section' : 'theme-atmosphere'} data-chapter={chapter} aria-hidden="true">
    <SceneArt chapter={chapter} />
    {items.map((kind, i) => <span key={i} className={'theme-atmosphere-item theme-atmosphere-item--' + kind + ' minangkala-position-' + i}><span className="minangkala-particle-motion">{motifs[kind]}</span></span>)}
  </div>;
}
