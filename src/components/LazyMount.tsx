import { type ReactNode, useEffect, useRef, useState } from 'react';

interface LazyMountProps {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
  rootMargin?: string;
}

export function LazyMount({ children, fallback = null, className, rootMargin = '320px' }: LazyMountProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || shouldMount) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldMount(true);
        observer.disconnect();
      },
      { rootMargin }
    );

    observer.observe(host);
    return () => observer.disconnect();
  }, [rootMargin, shouldMount]);

  return <div ref={hostRef} className={className}>{shouldMount ? children : fallback}</div>;
}
