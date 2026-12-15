'use client';

import { createContext, useContext, type ReactNode } from 'react';

const MusicSource = createContext<string | undefined>(undefined);

export function InvitationMusicSource({ src, children }: { src: string; children: ReactNode }) {
  return <MusicSource.Provider value={src}>{children}</MusicSource.Provider>;
}

export function useMusicSource() {
  return useContext(MusicSource);
}
