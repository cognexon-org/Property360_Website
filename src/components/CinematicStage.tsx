import { useEffect, useRef, useState, type ReactNode } from 'react';

type ScrollState = 'before' | 'active' | 'after';

interface CinematicStageProps {
  children: ReactNode;
  className?: string;
  initialActive?: boolean;
}

export function CinematicStage({
  children,
  className = '',
  initialActive = false
}: CinematicStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [scrollState, setScrollState] = useState<ScrollState>(initialActive ? 'active' : 'before');

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.12) {
          setScrollState('active');
          return;
        }

        setScrollState(entry.boundingClientRect.top < 0 ? 'after' : 'before');
      },
      {
        threshold: [0, 0.12, 0.3, 0.6],
        rootMargin: '-6% 0px -6% 0px'
      }
    );

    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={hostRef}
      data-scroll-state={scrollState}
      className={`cinematic-stage ${className}`.trim()}
    >
      {children}
    </div>
  );
}
