import { useEffect, useRef, useState } from 'react';

interface CinematicVideoProps {
  src: string;
  ariaLabel: string;
  className?: string;
  priority?: boolean;
  playbackRate?: number;
  loop?: boolean;
}

export function CinematicVideo({
  src,
  ariaLabel,
  className = '',
  priority = false,
  playbackRate = 1,
  loop = true
}: CinematicVideoProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isActive, setIsActive] = useState(priority);

  useEffect(() => {
    const host = hostRef.current;
    const video = videoRef.current;
    if (!host || !video) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    video.playbackRate = playbackRate;

    const syncPlayback = (visible: boolean) => {
      setIsActive(visible);

      if (reducedMotion.matches) {
        video.pause();
        return;
      }

      if (visible && document.visibilityState === 'visible') {
        void video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => syncPlayback(entry.isIntersecting && entry.intersectionRatio >= 0.16),
      {
        threshold: [0, 0.16, 0.45, 0.8],
        rootMargin: priority ? '120px 0px 120px 0px' : '180px 0px 180px 0px'
      }
    );

    observer.observe(host);

    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') {
        video.pause();
        return;
      }

      const rect = host.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight;
      syncPlayback(visible);
    };

    const onReducedMotionChange = () => onVisibilityChange();

    document.addEventListener('visibilitychange', onVisibilityChange);
    reducedMotion.addEventListener('change', onReducedMotionChange);

    if (priority && !reducedMotion.matches) {
      void video.play().catch(() => undefined);
    }

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotion.removeEventListener('change', onReducedMotionChange);
      video.pause();
    };
  }, [playbackRate, priority, src]);

  return (
    <div
      ref={hostRef}
      className={`cinematic-video-frame ${isActive ? 'is-active' : ''} ${className}`.trim()}
    >
      <video
        ref={videoRef}
        className="cinematic-video"
        src={src}
        aria-label={ariaLabel}
        autoPlay={priority}
        muted
        loop={loop}
        playsInline
        preload={priority ? 'auto' : 'metadata'}
        controls={false}
        disablePictureInPicture
      />
      <div className="cinematic-video-vignette" aria-hidden="true" />
      <div className="cinematic-video-sheen" aria-hidden="true" />
    </div>
  );
}
