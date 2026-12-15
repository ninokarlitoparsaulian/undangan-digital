'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { motionRules } from './motion';

/** Like RoyalMotion: content and artwork enter once, while scene visibility
 * controls only looping decoration. Never reset content on scrolling back. */
export function BotanicalMotion({children}: {children:ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    const invitation = root?.closest<HTMLElement>('.invitation.botanical');
    if (!root || !invitation || !('IntersectionObserver' in window)) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = new Set<HTMLElement>();
    const artwork = new Set<HTMLElement>();
    const scenes = new Set<HTMLElement>();
    let scheduled = 0;
    let openingTimer = 0;
    const finish = (node:HTMLElement, animate:boolean) => {
      revealObserver.unobserve(node);
      if (node.dataset.gardenShown) return;
      node.dataset.gardenShown = 'true';
      if (animate && !media.matches && !document.hidden && !node.matches(':focus-within')) {
        const rule = motionRules.find(item => node.matches(item.selector));
        if (rule) node.dataset.gardenReveal = rule.name;
      }
      delete node.dataset.gardenPending;
    };
    const showArt = (node:HTMLElement, animate:boolean) => {
      artObserver.unobserve(node);
      if (node.dataset.gardenArtShown) return;
      node.dataset.gardenArtShown = 'true';
      if (animate && !media.matches && !document.hidden) node.dataset.gardenArtEnter = 'true';
      delete node.dataset.gardenArtPending;
    };
    const revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting && targets.has(entry.target as HTMLElement)) finish(entry.target as HTMLElement,true);
    },{threshold:0,rootMargin:'6% 0px'});
    const artObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting && artwork.has(entry.target as HTMLElement)) showArt(entry.target as HTMLElement,true);
    },{threshold:0,rootMargin:'4% 0px'});
    const sceneObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (scenes.has(entry.target as HTMLElement)) {
        if (entry.isIntersecting) (entry.target as HTMLElement).dataset.gardenActive = 'true';
        else delete (entry.target as HTMLElement).dataset.gardenActive;
      }
    },{rootMargin:'80px 0px'});
    const clearTarget = (node:HTMLElement) => {
      delete node.dataset.gardenPending; delete node.dataset.gardenShown;
      delete node.dataset.gardenReveal; delete node.dataset.gardenDelay;
    };
    const clearArt = (node:HTMLElement) => {
      delete node.dataset.gardenArtPending; delete node.dataset.gardenArtShown;
      delete node.dataset.gardenArtEnter;
    };
    function scan() {
      if (!root) return;
      for (const node of targets) if (!root.contains(node)) { revealObserver.unobserve(node); targets.delete(node); clearTarget(node); }
      for (const node of artwork) if (!root.contains(node)) { artObserver.unobserve(node); artwork.delete(node); clearArt(node); }
      for (const node of scenes) if (!root.contains(node)) { sceneObserver.unobserve(node); scenes.delete(node); delete node.dataset.gardenActive; }
      const counts = new Map<Element,number>();
      root.querySelectorAll<HTMLElement>(motionRules.map(rule=>rule.selector).join(',')).forEach(node=>{
        const chapter = node.closest('.invitation-hero, .invitation-section');
        if (!chapter) return;
        const count = counts.get(chapter) ?? 0;
        counts.set(chapter,count+1);
        if (targets.has(node)) return;
        targets.add(node);
        node.dataset.gardenDelay = String(count % 4);
        if (media.matches || document.hidden) { finish(node,false); return; }
        // Don't hide already painted cover content or a focused control.
        if (!chapter.matches('.invitation-hero') && !node.matches(':focus-within')) node.dataset.gardenPending = 'true';
        revealObserver.observe(node);
      });
      root.querySelectorAll<HTMLElement>('.garden-object').forEach(node=>{
        if (artwork.has(node)) return;
        artwork.add(node);
        if (media.matches || document.hidden) { showArt(node,false); return; }
        if (!node.closest('.invitation-hero')) node.dataset.gardenArtPending = 'true';
        artObserver.observe(node);
      });
      root.querySelectorAll<HTMLElement>('.invitation-hero, .invitation-section').forEach(node=>{
        if (scenes.has(node)) return;
        scenes.add(node); sceneObserver.observe(node);
      });
    }
    const mutation = new MutationObserver(records=>{
      if (!records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===Node.ELEMENT_NODE))) return;
      if (!scheduled) scheduled = window.requestAnimationFrame(()=>{scheduled=0;scan();});
    });
    const onFocus = (event:FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return;
      for (let node:HTMLElement|null=event.target;node && node!==root;node=node.parentElement) {
        if (targets.has(node)) {
          finish(node,false);
          // Removing focus must not restart a completed CSS animation.
          delete node.dataset.gardenReveal;
        }
      }
    };
    const syncMotion = () => {
      if (media.matches) {
        targets.forEach(node=>{finish(node,false);delete node.dataset.gardenReveal;});
        artwork.forEach(node=>{showArt(node,false);delete node.dataset.gardenArtEnter;});
      }
    };
    const syncVisibility = () => {
      invitation.toggleAttribute('data-garden-hidden',document.hidden);
    };
    const onOpen = (event:MouseEvent) => {
      if (media.matches || !(event.target instanceof Element) || !event.target.closest('.invitation-hero-copy > button')) return;
      const hero=root.querySelector<HTMLElement>('.invitation-hero');
      if (!hero) return;
      for (const node of artwork) if (hero.contains(node)) {
        showArt(node,false);
        delete node.dataset.gardenArtEnter;
      }
      hero.dataset.gardenOpening='true';
      window.clearTimeout(openingTimer);
      openingTimer=window.setTimeout(()=>{delete hero.dataset.gardenOpening;},900);
    };
    invitation.setAttribute('data-garden-observed','');
    scan();syncVisibility();
    mutation.observe(root,{childList:true,subtree:true});
    root.addEventListener('focusin',onFocus);
    root.addEventListener('click',onOpen,true);
    document.addEventListener('visibilitychange',syncVisibility);
    media.addEventListener('change',syncMotion);
    return ()=>{
      revealObserver.disconnect();artObserver.disconnect();sceneObserver.disconnect();mutation.disconnect();
      if (scheduled) window.cancelAnimationFrame(scheduled);
      window.clearTimeout(openingTimer);
      root.removeEventListener('focusin',onFocus);
      root.removeEventListener('click',onOpen,true);
      document.removeEventListener('visibilitychange',syncVisibility);
      media.removeEventListener('change',syncMotion);
      invitation.removeAttribute('data-garden-observed');
      invitation.removeAttribute('data-garden-hidden');
      targets.forEach(clearTarget);artwork.forEach(clearArt);
      scenes.forEach(node=>{delete node.dataset.gardenActive;delete node.dataset.gardenOpening;});
    };
  },[]);
  return <div ref={ref} className="experience-motion-root">{children}</div>;
}
