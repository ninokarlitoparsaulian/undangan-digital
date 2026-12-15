'use client';

import { useEffect, useRef } from 'react';

/**
 * Video starts only while its viewing surface is mostly visible.
 * Autoplay is muted for mobile browser compatibility; guests can unmute manually.
 * Playback pauses when the video leaves view or the browser tab is hidden.
 */
export function ViewportVideo({ src, label }: { src: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let mostlyVisible = false;

    function syncPlayback() {
      if (!video) return;
      const shouldPlay = mostlyVisible
        && document.visibilityState === 'visible'
        && !reducedMotion.matches
        && !video.closest('.invitation-open-content[hidden]');

      if (!shouldPlay) {
        if (!video.paused) video.pause();
        return;
      }
      if (video.paused && !video.ended) {
        // Some browsers refuse autoplay despite muted + playsInline. Controls
        // remain usable instead of showing an unhandled play() rejection.
        void video.play().catch(() => {});
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      mostlyVisible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.6);
      syncPlayback();
    }, { threshold: [0, 0.25, 0.6] });

    observer.observe(video);
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener('change', syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      reducedMotion.removeEventListener('change', syncPlayback);
      if (!video.paused) video.pause();
    };
  }, []);

  return <video ref={videoRef} src={src} controls muted playsInline
    preload="metadata" aria-label={label} />;
}
