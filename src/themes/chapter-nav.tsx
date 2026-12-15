'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const symbols: Record<string, ReactNode> = {
  '#salam': <path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z" />,
  '#mempelai': <path d="M20.5 8.7c0 4.3-8.5 10.5-8.5 10.5S3.5 13 3.5 8.7a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2Z" />,
  '#acara': <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M3 10h18M8 14h3M8 17h5" /></>,
  '#galeri': <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m4 18 5.5-5.5 3.5 3.5 2.5-2.5L20 18" /></>,
  '#kisah': <><path d="M12 6c-2.8-2-5.7-2.3-9-1v14c3.3-1.3 6.2-1 9 1 2.8-2 5.7-2.3 9-1V5c-3.3-1.3-6.2-1-9 1ZM12 6v14" /></>,
  '#doa': <><path d="M12 21v-9M12 15C7 15 5 12 5 7c5 0 7 3 7 8ZM12 12c0-5 2-8 7-8 0 5-2 8-7 8Z" /></>,
  '#ucapan': <><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3.5 20l1.3-4.1A8.5 8.5 0 1 1 20.5 11.5Z" /><path d="M8.5 11.5h7" /></>,
  '#hadiah': <><rect x="3.5" y="9" width="17" height="12" rx="1.5" /><path d="M3 9h18M12 9v12M12 9c-5 0-6.5-1.5-6.5-3.5a2.3 2.3 0 0 1 4.2-1.3L12 9Zm0 0c5 0 6.5-1.5 6.5-3.5a2.3 2.3 0 0 0-4.2-1.3L12 9Z" /></>,
};

function SectionGlyph({ href }: { href: string }) {
  return <svg className="experience-nav-icon" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"
    strokeLinejoin="round" aria-hidden="true" focusable="false">
    {symbols[href] ?? <circle cx="12" cy="12" r="6" />}
  </svg>;
}

/** Demo and LIVE share the same viewport-based active section and navigable anchors. */
export function ChapterNav({ items, ariaLabel }: { items: { href: string; label: string }[]; ariaLabel: string }) {
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState('');
  const navigatingTo = useRef<string | null>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>(
      '.invitation-open-content .invitation-section',
    ));
    let frame: number | null = null;

    function updateActive() {
      frame = null;
      // Keep the selected chapter highlighted while its smooth scroll is in progress.
      if (navigatingTo.current) return;
      const marker = window.innerHeight * 0.35;
      const visible = sections.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= marker && bounds.bottom > marker;
      });
      const href = visible?.id ? '#' + visible.id : '';
      setActive((current) => current === href ? current : href);
    }

    function scheduleUpdate() {
      if (frame === null) frame = window.requestAnimationFrame(updateActive);
    }

    function finishNavigation(event: Event) {
      // The dock itself scrolls horizontally; only the page's scrollend completes navigation.
      if (event.target !== document && event.target !== window) return;
      navigatingTo.current = null;
      scheduleUpdate();
    }
    function interruptNavigation() {
      if (!navigatingTo.current) return;
      navigatingTo.current = null;
      scheduleUpdate();
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('scrollend', finishNavigation);
    window.addEventListener('wheel', interruptNavigation, { passive: true });
    window.addEventListener('touchstart', interruptNavigation, { passive: true });
    window.addEventListener('keydown', interruptNavigation);
    scheduleUpdate();
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('scrollend', finishNavigation);
      window.removeEventListener('wheel', interruptNavigation);
      window.removeEventListener('touchstart', interruptNavigation);
      window.removeEventListener('keydown', interruptNavigation);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [items]);

  useEffect(() => {
    if (!active) return;
    const nav = navRef.current;
    const link = [...(nav?.querySelectorAll<HTMLAnchorElement>('a') ?? [])]
      .find((item) => item.getAttribute('href') === active);
    if (!nav || !link) return;

    // Center using the actual rendered geometry, including the animated label.
    // Only scroll the dock, never the page. Re-measure after label expansion.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function centerActive() {
      if (!nav || !link) return;
      const bounds = link.getBoundingClientRect();
      const dock = nav.getBoundingClientRect();
      const left = nav.scrollLeft + bounds.left + bounds.width / 2 - dock.left - nav.clientLeft - nav.clientWidth / 2;
      nav.scrollTo({ left, behavior: reducedMotion ? 'instant' : 'smooth' });
    }
    function onLabelTransition(event: TransitionEvent) {
      if (event.propertyName === 'max-width' && event.target instanceof HTMLElement &&
          event.target.classList.contains('experience-nav-label') &&
          event.target.closest('a') === link) centerActive();
    }
    centerActive();
    if (!reducedMotion) nav.addEventListener('transitionend', onLabelTransition);
    return () => nav.removeEventListener('transitionend', onLabelTransition);
  }, [active]);

  return <nav ref={navRef} className="experience-nav" aria-label={ariaLabel}>
    {items.map(item => <a key={item.href} href={item.href}
      aria-label={item.label} title={item.label}
      aria-current={active === item.href ? 'location' : undefined}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const section = document.getElementById(item.href.slice(1));
        if (section) {
          event.preventDefault();
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          navigatingTo.current = reducedMotion ? null : item.href;
          setActive(item.href);
          // Preserve normal anchor URLs and Back navigation without an abrupt hash jump.
          if (window.location.hash !== item.href) window.history.pushState(null, '', item.href);
          section.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
        }
        // A pointer tap must not leave a stuck focus highlight; keyboard focus remains visible.
        if (event.detail > 0) event.currentTarget.blur();
      }}>
      <SectionGlyph href={item.href} />
      <span className="experience-nav-label" aria-hidden="true">{item.label}</span>
    </a>)}
  </nav>;
}
