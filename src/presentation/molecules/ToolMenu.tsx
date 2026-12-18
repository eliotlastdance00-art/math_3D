import { TOOLS, type Tool } from '../navigation/tools';

/** The same in every language. */
const NAMES: Record<Tool, string> = { kesik: 'Kesik 3D', matrisa: 'Matrisa 3D' };

interface Props {
  label: string;
  current: Tool;
}

/** Plain links: the address carries the tool, so Back, new tabs and bookmarks work. */
export function ToolMenu({ label, current }: Props) {
  return (
    <nav className="tools" aria-label={label}>
      {TOOLS.map((tool) => (
        <a key={tool} href={`#${tool}`} aria-current={tool === current ? 'page' : undefined}>
          {NAMES[tool]}
        </a>
      ))}
    </nav>
  );
}
