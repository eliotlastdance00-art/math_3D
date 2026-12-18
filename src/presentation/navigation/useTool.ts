import { useEffect, useRef, useState } from 'react';
import { loadTool, saveTool, toolFromHash, type Tool } from './tools';

const browserStorage = () => window.localStorage;

/** Puts the tool in the address without a new history entry. */
const showInAddress = (tool: Tool) => history.replaceState(history.state, '', `#${tool}`);

/**
 * The open tool follows the address, so links, Back and bookmarks all work.
 * Every page in the history names its tool: Back to the first page opens that tool again.
 */
export function useTool(): Tool {
  const [tool, setTool] = useState(() => toolFromHash(location.hash) ?? loadTool(browserStorage));
  const current = useRef(tool);

  useEffect(() => {
    current.current = tool;
    saveTool(browserStorage, tool);
    if (toolFromHash(location.hash) !== tool) showInAddress(tool);
  }, [tool]);

  useEffect(() => {
    const follow = () => {
      const next = toolFromHash(location.hash);
      if (next) setTool(next);
      else showInAddress(current.current);
    };
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);

  return tool;
}
