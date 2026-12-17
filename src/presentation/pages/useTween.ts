import { useCallback, useEffect, useRef } from 'react';

/** Runs one animation at a time; a new one replaces the old. */
export function useTween() {
  const frame = useRef(0);
  const stop = useCallback(() => cancelAnimationFrame(frame.current), []);
  useEffect(() => stop, [stop]);

  /** Calls `draw` with 0…1. People who asked for less motion get only the last frame. */
  const play = useCallback(
    (milliseconds: number, draw: (progress: number) => void) => {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        draw(1);
        return;
      }
      let start: number | null = null;
      const step = (now: number) => {
        start ??= now;
        const progress = Math.min(1, (now - start) / milliseconds);
        draw(progress);
        if (progress < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [stop],
  );

  return { play, stop };
}
