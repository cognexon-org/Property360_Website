import { useCallback, useRef } from 'react';
import { useStudioMessages, walkthroughUrl, type StudioMessage } from '../utils/studio';

interface WalkthroughEmbedProps {
  onClose: () => void;
  onOpenStudio: () => void;
}

export function WalkthroughEmbed({ onClose, onOpenStudio }: WalkthroughEmbedProps) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);

  useStudioMessages(
    useCallback(
      (message: StudioMessage) => {
        if (message === 'ready') frameRef.current?.focus({ preventScroll: true });
        if (message === 'close') onClose();
        if (message === 'studio') onOpenStudio();
      },
      [onClose, onOpenStudio]
    )
  );

  return (
    <iframe
      ref={frameRef}
      className="walkthrough-frame"
      src={walkthroughUrl}
      title="Interactive walkthrough of a sample home"
      allow="fullscreen; clipboard-write"
    />
  );
}
