import { useLayoutEffect, type RefObject } from 'react';

/**
 * Height left below the pinned picture for the field being typed in and its hint. With less,
 * the picture would hide the focused field (WCAG 2.2, 2.4.11 Focus Not Obscured): on a short
 * screen, a zoomed page or a small phone with its keyboard open, the picture is not pinned.
 */
export const ROOM_BELOW = 120;

/** Whether a pinned part of `pinned` px leaves enough of `visible` px for typing. */
export const canPin = (pinned: number, visible: number): boolean => visible - pinned >= ROOM_BELOW;

/**
 * Tells the CSS how tall the site header is, so that on a phone the picture can stay pinned
 * at the top (the header scrolls away) while the matrix is typed below it, and how tall that
 * pinned part is, so that scrolling to a heading stops below it. `data-pinned` says whether it fits.
 */
export function usePinnedStage(stage: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = stage.current;
    const header = element?.querySelector('.site-header');
    if (!element || !header) return;
    const root = document.documentElement;
    const measure = () => {
      const headerHeight = header.getBoundingClientRect().height;
      const pinned = element.getBoundingClientRect().height - headerHeight;
      // The visual viewport leaves out the on-screen keyboard and pinch zoom.
      const fits = canPin(pinned, window.visualViewport?.height ?? window.innerHeight);
      element.style.setProperty('--header-height', `${headerHeight}px`);
      element.toggleAttribute('data-pinned', fits);
      // What stays pinned: scrolling to a heading must stop below it, not under it.
      root.style.setProperty('--pinned-height', `${fits ? pinned : 0}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    observer.observe(element);
    window.visualViewport?.addEventListener('resize', measure);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.visualViewport?.removeEventListener('resize', measure);
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--pinned-height');
    };
  }, [stage]);
}
