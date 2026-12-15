'use client';

import { useEffect, useRef, useState } from 'react';
import { ViewportVideo } from './viewport-video';
import './gallery-lightbox.css';

type GalleryMedia = { id: string; kind: 'PHOTO' | 'VIDEO'; src: string; label: string };

export function GalleryLightbox({ media, heading, closeLabel, previousLabel, nextLabel }: {
  media: GalleryMedia[]; heading: string; closeLabel: string; previousLabel: string; nextLabel: string;
}) {
  const photos = media.filter(item => item.kind === 'PHOTO');
  const [activeId, setActiveId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<{ trigger: HTMLButtonElement; x: number; y: number } | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const index = photos.findIndex(photo => photo.id === activeId);
  const active = photos[index];
  const isOpen = Boolean(active);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isOpen && !element.open) element.showModal();
    else if (!isOpen && element.open) element.close();
  }, [isOpen]);

  function openPhoto(id: string, trigger: HTMLButtonElement) {
    // Touch browsers may leave focus on the invitation container rather than
    // the tapped button. Save the viewport before showModal changes focus.
    origin.current = { trigger, x: window.scrollX, y: window.scrollY };
    trigger.focus({ preventScroll: true });
    setActiveId(id);
  }

  function restoreOrigin() {
    const previous = origin.current;
    origin.current = null;
    touchStart.current = null;
    setActiveId(null);
    if (!previous) return;
    // Native dialog focus restoration has already run and the :has([open])
    // scroll lock is removed. Restore focus without a second scroll jump.
    if (previous.trigger.isConnected) previous.trigger.focus({ preventScroll: true });
    window.scrollTo({ left: previous.x, top: previous.y, behavior: 'instant' });
  }

  function move(offset: number) {
    if (index < 0 || photos.length < 2) return;
    setActiveId(photos[(index + offset + photos.length) % photos.length].id);
  }

  return <>
    <div className="experience-gallery">
      {media.map(item => item.kind === 'PHOTO' ?
        <figure key={item.id}>
          <button type="button" className="gallery-photo-trigger" aria-haspopup="dialog" onClick={event => openPhoto(item.id, event.currentTarget)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.src} alt={item.label} loading="lazy" />
          </button>
        </figure>
        : <figure key={item.id} className="experience-gallery-video"><ViewportVideo src={item.src} label={item.label} /></figure>)}
    </div>
    {photos.length > 0 && <dialog ref={dialog} className="gallery-lightbox" aria-label={heading}
      onClose={restoreOrigin}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      {active && <div className="gallery-lightbox-panel">
        <header className="gallery-lightbox-toolbar">
          <span aria-live="polite">{index + 1} / {photos.length}</span>
          <button type="button" className="gallery-lightbox-close" aria-label={closeLabel} onClick={() => dialog.current?.close()}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </header>
        <div className="gallery-lightbox-stage"
          onTouchStart={event => { const point = event.touches[0]; touchStart.current = point ? { x: point.clientX, y: point.clientY } : null; }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={event => {
            const start = touchStart.current;
            const end = event.changedTouches[0];
            touchStart.current = null;
            if (!start || !end) return;
            const dx = end.clientX - start.x;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.y) * 1.5) move(dx > 0 ? -1 : 1);
          }}>
          {photos.length > 1 && <button type="button" className="gallery-lightbox-arrow" aria-label={previousLabel} onClick={() => move(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m15 5-7 7 7 7" /></svg>
          </button>}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gallery-lightbox-image" key={active.id} src={active.src} alt={active.label} draggable={false} />
          {photos.length > 1 && <button type="button" className="gallery-lightbox-arrow" aria-label={nextLabel} onClick={() => move(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg>
          </button>}
        </div>
        {photos.length > 1 && <div className="gallery-lightbox-thumbnails">
          {photos.map(photo => <button type="button" key={photo.id} aria-label={photo.label} aria-current={photo.id === activeId ? 'true' : undefined} onClick={() => setActiveId(photo.id)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.src} alt="" loading="lazy" />
          </button>)}
        </div>}
      </div>}
    </dialog>}
  </>;
}
