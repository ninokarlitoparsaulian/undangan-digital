import type { ReactNode } from 'react';
import type { ThemeContent } from './contract';
import type { ThemeLabels } from './presentation';

/** Stable interface consumed by live invitation and demo routes. */
export interface InvitationProps {
  content: ThemeContent;
  labels: ThemeLabels;
  slug: string;
  guestName: string;
  children: ReactNode;
  initiallyOpen?: boolean;
  musicSrc?: string;
  demoMedia?: Record<string, string>;
}
