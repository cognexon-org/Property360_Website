/// <reference types="vite/client" />
import { useEffect } from 'react';

const STUDIO_URL = `${import.meta.env.BASE_URL}studio/index.html`;
const DESIGN_KEY = 'progressionai-studio-v3';

export type StudioMessage = 'ready' | 'home' | 'studio' | 'close';

export const walkthroughUrl = `${STUDIO_URL}?embed=walk`;

/** Shared designs arrive as #studio/d=...; the studio itself reads #d=... */
export function studioUrl(hash: string) {
  const shared = hash.match(/^#studio\/(d=.+)/);
  return shared ? `${STUDIO_URL}#${shared[1]}` : STUDIO_URL;
}

export function hasSavedDesign() {
  try {
    return localStorage.getItem(DESIGN_KEY) !== null;
  } catch {
    return false;
  }
}

/** Listens for messages sent by the studio running inside an iframe. */
export function useStudioMessages(onMessage: (message: StudioMessage) => void) {
  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.studio) onMessage(event.data.studio);
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, [onMessage]);
}
