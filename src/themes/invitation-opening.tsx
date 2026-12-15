'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useMusicSource } from './music-source';
import type { ThemeLabels } from './presentation';

export function InvitationOpening({ cover, coverImage, children, ambience, initiallyOpen = false, labels, navigation }: { cover: ReactNode; coverImage?: string; children: ReactNode; ambience?: ReactNode; initiallyOpen?: boolean; labels: ThemeLabels; navigation?: ReactNode }) {
  const [opened, setOpened] = useState(initiallyOpen);
  const content = useRef<HTMLDivElement>(null);
  const source = useMusicSource();
  const music = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [enabled, setEnabled] = useState(false);
  // Guest intent is separate from actual playback (background/video interruptions).
  const wantsMusic = useRef(false);
  const pageHidden = useRef(false);
  const pendingPlay = useRef(false);
  const attempt = useRef(0);
  const [musicError, setMusicError] = useState(false);
  const { musicPlay, musicPause, musicUnavailable } = labels;
  const canPlayMusic = Boolean(source && musicPlay && musicPause && musicUnavailable);

  const setMusicEnabled = useCallback((value: boolean) => {
    wantsMusic.current = value;
    setEnabled(value);
  }, []);

  const audibleVideos = useCallback(() => [...(content.current?.querySelectorAll('video') ?? [])]
    .filter(video => !video.paused && !video.ended && !video.muted && video.volume > 0), []);

  const pauseMusic = useCallback(() => {
    attempt.current += 1;
    pendingPlay.current = false;
    music.current?.pause();
  }, []);

  const syncMusic = useCallback(() => {
    const audio = music.current;
    if (!audio) return;
    if (!wantsMusic.current || document.hidden || pageHidden.current || audibleVideos().length > 0) {
      pauseMusic();
      return;
    }
    if (pendingPlay.current || !audio.paused) return;

    const request = ++attempt.current;
    pendingPlay.current = true;
    setMusicError(false);
    if (audio.error) audio.load();
    void audio.play().then(() => {
      if (attempt.current === request) pendingPlay.current = false;
    }).catch((error: unknown) => {
      // An interrupted play promise must not override a newer guest choice.
      if (attempt.current !== request) return;
      pendingPlay.current = false;
      setMusicEnabled(false);
      setPlaying(false);
      if (error instanceof DOMException && ['AbortError', 'NotAllowedError'].includes(error.name)) return;
      setMusicError(true);
    });
  }, [audibleVideos, pauseMusic, setMusicEnabled]);

  function enableMusic() {
    setMusicEnabled(true);
    // An explicit guest action gives music priority over audible video.
    for (const video of audibleVideos()) video.pause();
    syncMusic();
  }

  function toggleMusic() {
    if (wantsMusic.current) {
      setMusicEnabled(false);
      pauseMusic();
    } else {
      enableMusic();
    }
  }

  function syncForVideo(target: EventTarget) {
    if (target instanceof HTMLVideoElement) syncMusic();
  }

  useEffect(() => {
    const audio = music.current;
    if (!audio) return;

    const onPageHide = () => {
      pageHidden.current = true;
      pauseMusic();
    };
    const onPageShow = () => {
      pageHidden.current = false;
      syncMusic();
    };

    document.addEventListener('visibilitychange', syncMusic);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', syncMusic);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      attempt.current += 1;
      pendingPlay.current = false;
      audio.pause();
    };
  }, [source, canPlayMusic, pauseMusic, syncMusic]);

  useEffect(() => {
    if (!opened || initiallyOpen) return;
    // Focus stays on the opened content for keyboard and screen-reader users,
    // while the first available section is shown immediately after the cover.
    const container = content.current;
    container?.focus({ preventScroll: true });
    container?.querySelector<HTMLElement>('.invitation-section')?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [opened, initiallyOpen]);

  return (
    <>
      <header className="invitation-hero">
        {coverImage && <>
          {/* Direct image delivery works under the production CSP without inline styles. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="invitation-hero-demo-photo" src={coverImage} alt="" aria-hidden="true" fetchPriority="high" />
          <div className="invitation-hero-demo-shade" aria-hidden="true" />
        </>}
        {ambience}
        <div className="invitation-hero-copy">
          {cover}
          {!opened && <button type="button" onClick={() => {
            setOpened(true);
            if (canPlayMusic) enableMusic();
          }}>{labels.openingButton}</button>}
        </div>
      </header>
      <div className="invitation-open-content" ref={content} tabIndex={-1} hidden={!opened}
        onPlayCapture={(event) => syncForVideo(event.target)}
        onPauseCapture={(event) => syncForVideo(event.target)}
        onEndedCapture={(event) => syncForVideo(event.target)}
        onVolumeChangeCapture={(event) => syncForVideo(event.target)}>{children}</div>
      {canPlayMusic && <>
        <audio ref={music} src={source} loop preload="none"
          onPlay={() => syncMusic()}
          onPlaying={(event) => {
            if (!wantsMusic.current || document.hidden || pageHidden.current || audibleVideos().length) {
              pauseMusic();
            } else if (!event.currentTarget.paused) setPlaying(true);
          }}
          onWaiting={() => setPlaying(false)}
          onPause={(event) => { if (event.currentTarget.paused) setPlaying(false); }}
          onError={() => {
            attempt.current += 1;
            pendingPlay.current = false;
            setMusicEnabled(false);
            setPlaying(false);
            setMusicError(true);
          }} />
        {opened && <div className="invitation-music">
          <button type="button" aria-label={enabled ? musicPause : musicPlay}
            title={enabled ? musicPause : musicPlay}
            data-enabled={enabled} data-playing={playing} onClick={toggleMusic}>
            <svg className="invitation-music-icon" aria-hidden="true" focusable="false"
              width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18V5l11-2v13M9 9l11-2" />
              <ellipse cx="5.5" cy="18.5" rx="3.5" ry="2.5" fill="currentColor" />
              <ellipse cx="16.5" cy="16.5" rx="3.5" ry="2.5" fill="currentColor" />
              {!enabled && <><path className="invitation-music-slash-underlay" d="M3 3l18 18" strokeWidth="4" />
                <path d="M3 3l18 18" /></>}
            </svg>
          </button>
          {musicError && <span role="status">{musicUnavailable}</span>}
        </div>}
      </>}
      {opened && navigation}
    </>
  );
}

export function Countdown({ startsAt, labels }: { startsAt: string; labels: ThemeLabels }) {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    const target = Date.parse(startsAt);
    if (!Number.isFinite(target)) return;
    function tick() {
      const remaining = Math.max(0, Math.ceil((target - Date.now()) / 1000));
      setSeconds(remaining);
      return remaining;
    }
    const timer = window.setInterval(() => {
      if (tick() === 0) window.clearInterval(timer);
    }, 1000);
    if (tick() === 0) window.clearInterval(timer);
    return () => window.clearInterval(timer);
  }, [startsAt]);

  if (seconds === null) return null;
  if (seconds === 0) return <p>{labels.countdownFinished}</p>;
  const units = [
    [labels.countdownDays, Math.floor(seconds / 86400)],
    [labels.countdownHours, Math.floor(seconds / 3600) % 24],
    [labels.countdownMinutes, Math.floor(seconds / 60) % 60],
    [labels.countdownSeconds, seconds % 60],
  ] as const;

  return (
    <dl className="invitation-countdown" aria-label={labels.countdownAria}>
      {units.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
