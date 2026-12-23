import { useEffect, useRef, useState } from 'react';
import { focusMenuOnNextPage } from './menuFocus';
import { sharedTaskOf } from './taskLink';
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
export function usePage(): { page: Page; version: number } {
  const [page, setPage] = useState<Page>(() => pageFromHash(location.hash) ?? 'home');
  /** Grows when the address brings another task for the open tool: the tool starts anew with it. */
  const [version, setVersion] = useState(0);
  const current = useRef(page);
  const first = useRef(true);

  useEffect(() => {
    current.current = page;
    if (page !== 'home') saveTool(browserStorage, page);
    // Tidies an address such as `#worksheet` or a bare `#` into the page's own; a task in it stays.
    // One naming another page is left alone: the move there is on its way (see below).
    const named = pageFromHash(location.hash);
    if (named === null || (named === page && location.href.endsWith('#'))) showInAddress(page);
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
  }, [page]);

  useEffect(() => {
    const follow = () => {
      const next = pageFromHash(location.hash);
      // Another task for the tool that is open: it starts anew with it.
      if (next === current.current && sharedTaskOf(location.hash)) return setVersion((v) => v + 1);
      // A place on the page, such as the sheet, or the page that is open already.
      if (!next || next === current.current) return showInAddress(current.current);
      // Read before setPage: React may rebuild the page during this event.
      const used = document.activeElement;
      focusMenuOnNextPage(used instanceof HTMLAnchorElement && used.hash === location.hash);
      setPage(next);
    };
    addEventListener('hashchange', follow);
    // The address may have changed before this listened, while the page was still starting.
    if (pageFromHash(location.hash) !== current.current) follow();
    return () => removeEventListener('hashchange', follow);
  }, []);

  return { page, version };
}
