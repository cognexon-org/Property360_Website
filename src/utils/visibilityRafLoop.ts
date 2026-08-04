export function createVisibilityRafLoop(
  element: Element,
  onFrame: (time: number) => void
) {
  let frameId = 0;
  let isIntersecting = false;
  let disposed = false;

  const stop = () => {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  };

  const tick = (time: number) => {
    frameId = 0;
    if (disposed || !isIntersecting || document.hidden) return;
    onFrame(time);
    frameId = requestAnimationFrame(tick);
  };

  const start = () => {
    if (disposed || frameId || !isIntersecting || document.hidden) return;
    frameId = requestAnimationFrame(tick);
  };

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      isIntersecting = entry.isIntersecting;
      if (isIntersecting) start();
      else stop();
    },
    { threshold: 0.01 }
  );
  intersectionObserver.observe(element);

  const onVisibilityChange = () => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const rect = element.getBoundingClientRect();
  isIntersecting = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  start();

  return () => {
    disposed = true;
    stop();
    intersectionObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
}
