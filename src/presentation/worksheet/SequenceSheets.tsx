import { useMemo, type Ref } from 'react';
import { isNear, monotony, neighbourhood, range, terms } from '../../domain/sequence';
import { parseFormula } from '../../domain/formula';
import { useI18n } from '../../i18n/I18nProvider';
import { heights, niceTicks } from '../scene/sequencePicture';
import { prettyFormula } from '../text/surfaceText';
import { INK, SHEET, SIZE } from './paper';
import { COLUMN, Sheet } from './Sheet';
import { SheetText } from './SheetText';
import { Blank } from './TaskSheet';

/** Terms on paper: n₀ of the book's example (10) and a little after it. */
export const SHEET_TERMS = 12;
/** Terms checked for the answers, as on the screen. */
const CHECKED = 1000;
/** Terms asked for by name: x₁ … x₅. */
const NAMED = 5;
const GRID = '#b8b8b8';
const BAND = '#e4e4e4';
const ROOM = { left: 64, right: 24, top: 24, bottom: 44 };

interface Props {
  ref: Ref<SVGSVGElement>;
  formula: string;
  /** The limit checked and its ε, or null when there is none. */
  limit: { text: string; a: number; epsilon: number } | null;
}

/** xₙ written as the book writes it: (−1)ⁿ, n², π. */
const pretty = (formula: string) => prettyFormula(formula).replace(/\^n(?![a-z])/g, 'ⁿ').replace(/\bpi\b/g, 'π');

/** The task: the sequence, the terms to find and mark, n₀ for the a and ε given, and its properties. */
export function SequenceTaskSheet({ ref, formula, limit }: Props) {
  const { m, exact } = useI18n();
  const t = m.sequence.sheet;
  const { values } = useFacts(formula, limit);
  const sentences = [
    t.given(pretty(formula)),
    t.termsAsk,
    ...(limit ? [t.n0Ask(limit.text, exact(limit.epsilon))] : []),
    t.propertiesAsk(limit ? 3 : 2),
  ];
  return (
    <Sheet ref={ref} title={m.sheet.task} sentences={sentences}>
      {() => (
        <>
          <Blank label={m.sheet.pupil} from={24} to={COLUMN - 26} />
          <Blank label={m.matrix.sheet.group} from={COLUMN} to={SHEET.width - 24} />
          <g transform="translate(8 130)">
            <TermsGraph values={values} limit={limit} isAnswer={false} show={exact} />
          </g>
        </>
      )}
    </Sheet>
  );
}

/** The answer: the terms named and marked, n₀, and what the checked terms show. */
export function SequenceAnswerSheet({ ref, formula, limit }: Props) {
  const { m, exact } = useI18n();
  const t = m.sequence.sheet;
  const { values, near, word, bounds } = useFacts(formula, limit);
  const named = values.slice(0, NAMED).map((value, i) => {
    const name = `x${'₁₂₃₄₅'[i] ?? ''}`;
    if (!Number.isFinite(value)) return `${name} —`;
    const is = Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-6 ? '=' : '≈';
    return `${name} ${is} ${exact(value)}`;
  });
  const sentences = [t.given(pretty(formula)), t.termsAre(named.join('; '))];
  if (near) sentences.push(!near.isSettled ? t.notSettled(String(CHECKED)) : near.n0 === 0 ? t.allInside : t.n0Is(String(near.n0)));
  if (bounds) sentences.push(t.properties(near ? 3 : 2, String(CHECKED), m.sequence.monotonyWords[word], exact(bounds.low), exact(bounds.high)));
  return (
    <Sheet ref={ref} title={m.sheet.answer} sentences={sentences}>
      {() => (
        <g transform="translate(8 130)">
          <TermsGraph values={values} limit={limit} n0={near?.isSettled ? near.n0 : null} isAnswer show={exact} />
        </g>
      )}
    </Sheet>
  );
}

function useFacts(formula: string, limit: Props['limit']) {
  const a = limit?.a ?? null;
  const epsilon = limit?.epsilon ?? 0;
  return useMemo(() => {
    const parsed = parseFormula(formula, ['n']);
    const all = parsed.ok ? terms(parsed.f, CHECKED) : [];
    return {
      values: all.slice(0, SHEET_TERMS),
      near: a === null ? null : neighbourhood(all, a, epsilon),
      word: monotony(all),
      bounds: range(all),
    };
  }, [formula, a, epsilon]);
}

interface GraphProps {
  values: readonly number[];
  limit: Props['limit'];
  n0?: number | null;
  /** The task sheet has the grid to mark the terms on; the answer has them marked. */
  isAnswer: boolean;
  show: (value: number) => string;
}

/**
 * The (n; xₙ) plane of the first terms, as on the screen but in ink: the band (a − ε; a + ε)
 * in grey, a dashed, and on the answer the terms as dots, those outside the band hollow.
 */
function TermsGraph({ values, limit, n0 = null, isAnswer, show }: GraphProps) {
  const width = SIZE;
  const height = SIZE - 10;
  const band = limit ? { a: limit.a, epsilon: limit.epsilon } : null;
  const { low, high } = heights(values, band);
  const x = (n: number) => ROOM.left + ((n - 0.5) / SHEET_TERMS) * (width - ROOM.left - ROOM.right);
  const y = (v: number) => ROOM.top + ((high - v) / (high - low)) * (height - ROOM.top - ROOM.bottom);
  const bottom = height - ROOM.bottom;
  const axisX = ROOM.left - 8;
  const right = width - ROOM.right;
  const ns = Array.from({ length: SHEET_TERMS }, (_, i) => i + 1);
  return (
    <g>
      {band && (
        <>
          <rect x={axisX} y={y(band.a + band.epsilon)} width={right - axisX} height={Math.max(1, y(band.a - band.epsilon) - y(band.a + band.epsilon))} fill={BAND} stroke="none" />
          <line x1={axisX} y1={y(band.a)} x2={right} y2={y(band.a)} stroke={INK} strokeWidth="1.5" strokeDasharray="8,5" />
        </>
      )}
      <g stroke={GRID} strokeWidth="1">
        {niceTicks(low, high).map((tick) => (
          <line key={tick} x1={axisX} y1={y(tick)} x2={right} y2={y(tick)} />
        ))}
        {ns.map((n) => (
          <line key={n} x1={x(n)} y1={ROOM.top} x2={x(n)} y2={bottom} />
        ))}
      </g>
      <line x1={axisX} y1={ROOM.top - 6} x2={axisX} y2={bottom} stroke={INK} strokeWidth="1.5" />
      <line x1={axisX} y1={bottom} x2={right + 6} y2={bottom} stroke={INK} strokeWidth="1.5" />
      <g fontSize="15">
        {niceTicks(low, high).map((tick) => (
          <text key={tick} x={axisX - 8} y={y(tick) + 5} textAnchor="end">
            {show(tick)}
          </text>
        ))}
        {ns.map((n) => (
          <text key={n} x={x(n)} y={bottom + 20} textAnchor="middle">
            {String(n)}
          </text>
        ))}
        <text x={right + 6} y={bottom + 38} textAnchor="end">
          n
        </text>
        {band && (
          <SheetText x={right} y={y(band.a) - 6} textAnchor="end">
            {`a = ${limit?.text ?? ''}`}
          </SheetText>
        )}
      </g>
      {isAnswer && n0 !== null && n0 > 0 && n0 < SHEET_TERMS && (
        <g>
          <line x1={x(n0 + 0.5)} y1={ROOM.top} x2={x(n0 + 0.5)} y2={bottom} stroke={INK} strokeWidth="1.5" strokeDasharray="3,4" />
          <text x={x(n0 + 0.5) + 5} y={ROOM.top + 14} fontSize="15">{`n₀ = ${n0}`}</text>
        </g>
      )}
      {isAnswer &&
        values.map((v, i) =>
          Number.isFinite(v) && v >= low && v <= high ? (
            <circle
              key={i}
              cx={x(i + 1)}
              cy={y(v)}
              r={5}
              fill={band && !isNear(v, band.a, band.epsilon) ? '#ffffff' : INK}
              stroke={INK}
              strokeWidth="1.5"
            />
          ) : null,
        )}
    </g>
  );
}
