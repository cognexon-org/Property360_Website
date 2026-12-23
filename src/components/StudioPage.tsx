import { useCallback, useEffect, useRef, useState } from 'react';
import { studioUrl, useStudioMessages, type StudioMessage } from '../utils/studio';

interface StudioPageProps {
  onExit: () => void;
}

export function StudioPage({ onExit }: StudioPageProps) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [source, setSource] = useState(() => ({ url: studioUrl(window.location.hash), id: 0 }));

  // A shared-design link pasted while the studio is already open.
  useEffect(() => {
    const onHashChange = () => {
      if (/^#studio\/d=/.test(window.location.hash)) {
        setSource((current) => ({ url: studioUrl(window.location.hash), id: current.id + 1 }));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useStudioMessages(
    useCallback(
      (message: StudioMessage) => {
        if (message === 'home') onExit();
        if (message === 'ready') {
          // Drop the shared design from the address so a refresh keeps later edits.
          if (window.location.hash !== '#studio') window.history.replaceState(null, '', '#studio');
          frameRef.current?.focus({ preventScroll: true });
        }
      },
      [onExit]
    )
  );

  return (
    <iframe
      key={source.id}
      ref={frameRef}
      className="studio-frame"
      src={source.url}
      title="ProgressionAi design studio"
      allow="fullscreen; clipboard-write"
    />
  );
}
