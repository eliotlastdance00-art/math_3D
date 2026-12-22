import { useLayoutEffect, useRef } from 'react';
import { TOOLS, type Tool } from '../navigation/tools';

interface Props {
  label: string;
  names: Record<Tool, string>;
  /** Null on the start page. */
  current: Tool | null;
}

/** Plain links: the address carries the tool, so Back, new tabs and bookmarks work. */
export function ToolMenu({ label, names, current }: Props) {
  const row = useRef<HTMLElement>(null);
  // On a phone the row scrolls sideways: the tool that is open must be in sight, also once the
  // names are in another language or the font has arrived and made them wider.
  useLayoutEffect(() => {
    const show = () => {
      const link = row.current?.querySelector<HTMLElement>('[aria-current]');
      if (row.current && link) row.current.scrollLeft = link.offsetLeft - (row.current.clientWidth - link.offsetWidth) / 2;
    };
    show();
    void document.fonts.ready.then(show);
  }, [current, names]);
  return (
    <nav ref={row} className="tools" aria-label={label} onFocus={(event) => event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' })}>
      {TOOLS.map((tool) => (
        <a key={tool} href={`#${tool}`} aria-current={tool === current ? 'page' : undefined}>
          {names[tool]}
        </a>
      ))}
    </nav>
  );
}
