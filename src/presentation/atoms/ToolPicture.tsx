import type { Tool } from '../navigation/tools';
import { TRIANGLE } from '../scene/cubePicture';
import { CubeCut } from './CubeCut';

/** Terms of a sequence that close in on its limit from both sides: 32 ± 20·0.7ⁿ. */
const TERMS = [0, 1, 2, 3, 4, 5, 6].map((n) => [10 + n * 7.5, 32 + 20 * (-0.7) ** n] as const);
const DIE = (x: number, y: number, pips: readonly (readonly [number, number])[]) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className="die" width="24" height="24" rx="5" />
    {pips.map(([a, b]) => (
      <circle key={`${a}${b}`} className="pip" cx={a} cy={b} r="2.4" />
    ))}
  </g>
);

/** A small drawing of what each tool shows, beside its name on the start page. */
export function ToolPicture({ tool }: { tool: Tool }) {
  if (tool === 'kesik') return <CubeCut cut={TRIANGLE} size={64} className="tool-picture" />;
  return (
    <svg className="tool-picture" viewBox="0 0 64 64" aria-hidden="true">
      {tool === 'matrisa' && (
        <>
          <polygon className="before" points="14,50 38,50 38,26 14,26" />
          <polygon className="after" points="14,50 44,44 54,16 24,22" />
          <line className="axis-i" x1="14" y1="50" x2="44" y2="44" />
          <line className="axis-j" x1="14" y1="50" x2="24" y2="22" />
        </>
      )}
      {tool === 'funksiya' && (
        <g transform="rotate(-20 32 32)">
          {[24, 16, 8].map((rx) => (
            <ellipse key={rx} className="level" cx="32" cy="32" rx={rx} ry={rx * 0.58} />
          ))}
          <circle className="point" cx="32" cy="32" r="3" />
        </g>
      )}
      {tool === 'yzygiderlik' && (
        <>
          <rect className="band" x="4" y="26" width="56" height="12" />
          <line className="limit" x1="4" y1="32" x2="60" y2="32" />
          {TERMS.map(([x, y]) => (
            <circle key={x} className="point" cx={x} cy={y.toFixed(1)} r="3" />
          ))}
        </>
      )}
      {tool === 'aylanma' && (
        <>
          <polygon className="after" points="32,6 54,56 10,56" />
          <ellipse className="cut-curve" cx="31" cy="40" rx="15" ry="5" transform="rotate(-24 31 40)" />
        </>
      )}
      {tool === 'ahtimallyk' && (
        <>
          {DIE(5, 14, [[6, 6], [12, 12], [18, 18]])}
          {DIE(35, 26, [[6, 6], [18, 6], [12, 12], [6, 18], [18, 18]])}
        </>
      )}
    </svg>
  );
}
