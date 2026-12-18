import { TOOLS, type Tool } from '../navigation/tools';

interface Props {
  label: string;
  names: Record<Tool, string>;
  current: Tool;
}

/** Plain links: the address carries the tool, so Back, new tabs and bookmarks work. */
export function ToolMenu({ label, names, current }: Props) {
  return (
    <nav className="tools" aria-label={label}>
      {TOOLS.map((tool) => (
        <a key={tool} href={`#${tool}`} aria-current={tool === current ? 'page' : undefined}>
          {names[tool]}
        </a>
      ))}
    </nav>
  );
}
