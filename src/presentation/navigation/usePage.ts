import { useEffect, useRef, useState } from 'react';
import { pageFromHash, saveTool, type Page } from './tools';

const browserStorage = () => window.localStorage;

/** Puts the page in the address without a new history entry: the start page has no hash at all. */
const showInAddress = (page: Page) =>
  history.replaceState(history.state, '', page === 'home' ? location.pathname + location.search : `#${page}`);

/**
 * The open page follows the address, so links, Back and bookmarks all work.
 * A new page starts at its top; if a link took us there, the keyboard focus goes to the same
 * place in the new page's header: the current tool in the menu, or the site's name.
 */
export function usePage(): Page {
  const [page, setPage] = useState<Page>(() => pageFromHash(location.hash) ?? 'home');
  const current = useRef(page);
  const refocus = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    current.current = page;
    if (page !== 'home') saveTool(browserStorage, page);
    // Also tidies an address such as `#worksheet` or a bare `#` into the page's own.
    showInAddress(page);
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    if (refocus.current) {
      refocus.current = false;
      document.querySelector<HTMLElement>('.site-header a[aria-current="page"]')?.focus({ preventScroll: true });
    }
  }, [page]);

  useEffect(() => {
    const follow = () => {
      const next = pageFromHash(location.hash);
      // A place on the page, such as the sheet, or the page that is open already.
      if (!next || next === current.current) return showInAddress(current.current);
      // Read before setPage: React may rebuild the page during this event.
      const used = document.activeElement;
      refocus.current = used instanceof HTMLAnchorElement && used.hash === location.hash;
      setPage(next);
    };
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);

  return page;
}
