import { useEffect, useRef, useState } from 'react';
import { loadTool, saveTool, toolFromHash, type Tool } from './tools';

const browserStorage = () => window.localStorage;

/** Puts the tool in the address without a new history entry. */
const showInAddress = (tool: Tool) => history.replaceState(history.state, '', `#${tool}`);

/**
 * The open tool follows the address, so links, Back and bookmarks all work.
 * Every page in the history names its tool: Back to the first page opens that tool again.
 * A new tool rebuilds the page; if a link took us there, the keyboard focus goes back to that link.
 */
export function useTool(): Tool {
  const [tool, setTool] = useState(() => toolFromHash(location.hash) ?? loadTool(browserStorage));
  const current = useRef(tool);
  const refocus = useRef(false);

  useEffect(() => {
    current.current = tool;
    saveTool(browserStorage, tool);
    if (toolFromHash(location.hash) !== tool) showInAddress(tool);
    if (refocus.current) {
      refocus.current = false;
      document.querySelector<HTMLElement>(`a[href="#${tool}"][aria-current="page"]`)?.focus({ preventScroll: true });
    }
  }, [tool]);

  useEffect(() => {
    const follow = () => {
      const next = toolFromHash(location.hash);
      if (!next) return showInAddress(current.current);
      // Read before setTool: React may rebuild the page during this event.
      const used = document.activeElement;
      refocus.current = used instanceof HTMLAnchorElement && used.hash === location.hash;
      setTool(next);
    };
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);

  return tool;
}
