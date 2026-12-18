import { useLayoutEffect, type RefObject } from 'react';

/**
 * Tells the CSS how tall the site header is, so that on a phone the picture can stay pinned
 * at the top (the header scrolls away) while the matrix is typed below it, and how tall that
 * pinned part is, so that scrolling to a heading stops below it.
 */
export function usePinnedStage(stage: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = stage.current;
    const header = element?.querySelector('.site-header');
    if (!element || !header) return;
    const root = document.documentElement;
    const measure = () => {
      const headerHeight = header.getBoundingClientRect().height;
      element.style.setProperty('--header-height', `${headerHeight}px`);
      // What stays pinned: scrolling to a heading must stop below it, not under it.
      root.style.setProperty('--pinned-height', `${element.getBoundingClientRect().height - headerHeight}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--pinned-height');
    };
  }, [stage]);
}
