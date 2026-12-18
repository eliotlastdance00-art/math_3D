import { useLayoutEffect, type RefObject } from 'react';

/**
 * Tells the CSS how tall the site header is, so that on a phone the picture can stay pinned
 * at the top (the header scrolls away) while the matrix is typed below it.
 */
export function usePinnedStage(stage: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = stage.current;
    const header = element?.querySelector('.site-header');
    if (!element || !header) return;
    const measure = () => element.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, [stage]);
}
