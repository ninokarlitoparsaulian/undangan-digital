'use client';

import { useEffect, useRef, type ReactNode } from 'react';
export interface MotionRule { selector: string; name: string }


/** Mengatur kelas animasi tanpa mengubah struktur DOM yang dikelola React. */
export function ThemeMotion({ rules, children }: { rules: readonly MotionRule[]; children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const invitation = root?.closest<HTMLElement>('.invitation');
    if (!root || !invitation) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !('IntersectionObserver' in window)) return;

    const elements = new Set<HTMLElement>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('terlihat');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px 4% 0px' });

    for (const { selector, name } of rules) {
      root.querySelectorAll<HTMLElement>(selector).forEach((element) => {
        if (elements.has(element)) return;
        element.dataset.gerak = name;
        elements.add(element);
        observer.observe(element);
      });
    }
    // Tanpa JavaScript, konten tetap terlihat; atribut ini hanya aktif sesudah observer siap.
    invitation.dataset.animasiAktif = 'true';

    return () => {
      observer.disconnect();
      delete invitation.dataset.animasiAktif;
      for (const element of elements) {
        delete element.dataset.gerak;
        element.classList.remove('terlihat');
      }
    };
  }, [rules]);

  return <div ref={rootRef} className="experience-motion-root">{children}</div>;
}
