'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { motionRules } from './motion';

export function MinangkalaMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;
    const targets = new Set<HTMLElement>();
    const scenes = new Set<HTMLElement>();
    const reveal = (node: HTMLElement) => {
      node.dataset.minangkalaShown = 'true';
      observer.unobserve(node);
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) reveal(entry.target as HTMLElement);
    }, { threshold: 0.01, rootMargin: '0px 0px -2% 0px' });
    const artObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.minangkalaArtShown = 'true';
        artObserver.unobserve(entry.target);
      }
    }, { threshold: 0.01 });
    const sceneObserver = new IntersectionObserver(entries => {
      for (const entry of entries) (entry.target as HTMLElement).dataset.minangkalaActive = String(entry.isIntersecting);
    }, { rootMargin: '80px 0px' });
    const art = new Set<HTMLElement>();
    function scan() {
      if (!root) return;
      for (const node of targets) if (!root.contains(node)) { observer.unobserve(node); targets.delete(node); }
      for (const node of art) if (!root.contains(node)) { artObserver.unobserve(node); art.delete(node); }
      const counts = new Map<Element, number>();
      // DOM order, scoped to each chapter: stagger does not restart for every selector.
      const rules = motionRules.map(rule => rule.selector).join(',');
      root.querySelectorAll<HTMLElement>(rules).forEach(node => {
        const rule = motionRules.find(item => node.matches(item.selector));
        const scene = node.closest('.invitation-hero, .invitation-section');
        if (!rule || !scene) return;
        const count = counts.get(scene) ?? 0;
        counts.set(scene, count + 1);
        if (targets.has(node)) return;
        targets.add(node);
        node.dataset.minangkalaReveal = rule.name;
        node.dataset.minangkalaDelay = String(count % 5);
        observer.observe(node);
      });
      root.querySelectorAll<HTMLElement>('.minangkala-object, .theme-atmosphere-item').forEach(node => {
        if (art.has(node)) return;
        art.add(node);
        node.dataset.minangkalaArtReady = 'true';
        if (!node.dataset.minangkalaArtOrder) node.dataset.minangkalaArtOrder = String(art.size % 5);
        artObserver.observe(node);
      });
      root.querySelectorAll<HTMLElement>('.invitation-hero, .invitation-section').forEach(node => {
        if (scenes.has(node)) return;
        scenes.add(node);
        node.dataset.minangkalaActive = 'false';
        sceneObserver.observe(node);
      });
    }
    let scheduled = 0;
    const mutation = new MutationObserver(records => {
      if (!records.some(record => [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === Node.ELEMENT_NODE))) return;
      if (!scheduled) scheduled = window.requestAnimationFrame(() => { scheduled = 0; scan(); });
    });
    function onFocus(event: FocusEvent) {
      if (!(event.target instanceof HTMLElement)) return;
      let node: HTMLElement | null = event.target;
      while (node && node !== root) {
        if (targets.has(node)) reveal(node);
        node = node.parentElement;
      }
    }
    function onPreference() {
      if (!root || !preference.matches) return;
      delete root.dataset.minangkalaReady;
      targets.forEach(reveal);
      art.forEach(node => { node.dataset.minangkalaArtShown = 'true'; artObserver.unobserve(node); });
    }
    scan();
    root.dataset.minangkalaReady = 'true';
    mutation.observe(root, { childList: true, subtree: true });
    root.addEventListener('focusin', onFocus);
    preference.addEventListener('change', onPreference);
    return () => {
      observer.disconnect(); artObserver.disconnect(); sceneObserver.disconnect(); mutation.disconnect();
      if (scheduled) window.cancelAnimationFrame(scheduled);
      root.removeEventListener('focusin', onFocus);
      preference.removeEventListener('change', onPreference);
      delete root.dataset.minangkalaReady;
      targets.forEach(node => { delete node.dataset.minangkalaReveal; delete node.dataset.minangkalaShown; delete node.dataset.minangkalaDelay; });
      art.forEach(node => { delete node.dataset.minangkalaArtReady; delete node.dataset.minangkalaArtShown; });
      scenes.forEach(node => { delete node.dataset.minangkalaActive; });
    };
  }, []);
  return <div ref={ref} className="experience-motion-root">{children}</div>;
}
