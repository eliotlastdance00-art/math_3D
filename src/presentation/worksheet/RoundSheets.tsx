import type { Ref } from 'react';
import { sheetQuestions, type RoundSheetQuestion } from '../../application/roundSheet';
import type { RoundPlane, RoundSection, RoundSolid } from '../../domain/roundSolids';
import { isShownExactly } from '../../i18n/format';
import { useI18n } from '../../i18n/I18nProvider';
import { sideView } from '../scene/roundPicture';
import { layoutShape } from '../scene/trueShape';
import { givenText, signed } from '../text/roundText';
import { INK, SHEET, SIZE } from './paper';
import { COLUMN, Sheet } from './Sheet';
import { Blank } from './TaskSheet';

interface Props {
  ref: Ref<SVGSVGElement>;
  solid: RoundSolid;
  plane: RoundPlane;
  section: RoundSection;
}

/** Paper colours, as attributes: the page's theme must not reach the sheet. */
const PAPER = { solid: '#e4e4e4', cut: '#d62839' };
/** The side view's square, as the other sheets place their drawing. */
const DRAWING = { x: 8, y: 130, size: SIZE - 16 };
/** The true shape needs at least this much room under the answers. */
const SHAPE_ROOM = 80;

const numbered = (sentences: readonly string[]) => sentences.map((sentence, i) => `${i + 1}. ${sentence}`);

/** The part of the plane inside the solid, along s. */
function spanOf(section: RoundSection): [number, number] | null {
  if (section.outline.length === 0) return null;
  const along = section.outline.map(({ s }) => s);
  return [Math.min(...along), Math.max(...along)];
}

/** The solid cut along its axis, in ink. The answer adds the cut and the cone's γ. */
function SideDrawing({ solid, plane, section, isAnswer }: Omit<Props, 'ref'> & { isAnswer: boolean }) {
  const box = { width: DRAWING.size, height: DRAWING.size };
  const view = sideView(solid, plane, box, spanOf(section));
  const line = (from: { x: number; y: number }, to: { x: number; y: number }) => ({ x1: from.x, y1: from.y, x2: to.x, y2: to.y });
  return (
    <g className="side-drawing" transform={`translate(${DRAWING.x} ${DRAWING.y})`}>
      <path d={view.solid.path} fill={PAPER.solid} stroke={INK} strokeWidth={2} />
      <line {...line(view.axis.from, view.axis.to)} stroke={INK} strokeWidth={1.5} strokeDasharray="6 5" />
      <line {...line(view.plane.from, view.plane.to)} stroke={INK} strokeWidth={2} />
      {isAnswer && view.chord && <line className="chord" {...line(view.chord.from, view.chord.to)} stroke={PAPER.cut} strokeWidth={5} />}
      {view.tilt && (
        <g>
          {view.tilt.level && <line {...line(view.tilt.level.from, view.tilt.level.to)} stroke={INK} strokeWidth={1.5} strokeDasharray="4 4" />}
          <path d={view.tilt.path} fill="none" stroke={INK} strokeWidth={1.5} />
          <text x={view.tilt.label.x} y={view.tilt.label.y} fontSize={18} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
            θ
          </text>
        </g>
      )}
      {isAnswer && view.gamma && (
        <g>
          <path d={view.gamma.path} fill="none" stroke={INK} strokeWidth={1.5} />
          <text x={view.gamma.label.x} y={view.gamma.label.y} fontSize={18} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
            γ
          </text>
        </g>
      )}
    </g>
  );
}

/** The section seen straight on, fitted into the room left under the answers. */
function ShapeDrawing({ section, top }: { section: RoundSection; top: number }) {
  const box = { width: SHEET.width - 24 - COLUMN, height: SHEET.height - 16 - top };
  const { corners } = layoutShape(
    section.outline.map(({ s, t }) => ({ x: s, y: -t })),
    box,
  );
  return (
    <g className="shape-drawing" transform={`translate(${COLUMN} ${top})`}>
      <polygon points={corners.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} fill={PAPER.cut} stroke={INK} strokeWidth={1.5} />
    </g>
  );
}

function useTexts({ solid, plane, section }: Omit<Props, 'ref'>) {
  const { m, n } = useI18n();
  const t = m.round;
  const questions = sheetQuestions(solid, section);
  const answerOf = (question: RoundSheetQuestion): string => {
    switch (question) {
      case 'gamma': {
        if (solid.kind !== 'cone') return '';
        const gamma = (Math.atan2(solid.h, solid.r) * 180) / Math.PI;
        const { tilt } = plane;
        const compare = tilt === 0 ? 'θ = 0°' : Math.abs(tilt - gamma) < 1e-9 ? 'θ = γ' : `θ = ${n(tilt)}° ${tilt < gamma ? '<' : '>'} γ`;
        // A comparison stays on one line of the sheet.
        return t.sheet.gammaIs(signed(n, gamma), compare.replaceAll(' ', '\u00a0'));
      }
      // The curve's name; γ's answer has already compared θ with it.
      case 'kind':
        return t.readout[section.kind];
      case 'radius':
        return t.radius(signed(n, section.axes?.across ?? 0));
      case 'axes': {
        const { along = 0, across = 0 } = section.axes ?? {};
        return t.axes(signed(n, Math.max(along, across)), signed(n, Math.min(along, across)));
      }
      case 'area': {
        const exact = section.piTimes !== null && isShownExactly(section.piTimes) ? `${n(section.piTimes)}π` : null;
        return t.area(exact, n(section.area));
      }
    }
  };
  return { m, given: givenText(t, n, solid, plane), asks: questions.map((q) => t.sheet.ask[q]), answers: questions.map(answerOf) };
}

/** The task: the solid and the plane drawn from the side and in words, and what to find. */
export function RoundTaskSheet({ ref, ...cut }: Props) {
  const { m, given, asks } = useTexts(cut);
  return (
    <Sheet ref={ref} title={m.sheet.task} sentences={[given, ...numbered(asks)]}>
      {() => (
        <>
          <Blank label={m.sheet.pupil} from={24} to={COLUMN - 26} />
          <Blank label={m.matrix.sheet.group} from={COLUMN} to={SHEET.width - 24} />
          <SideDrawing {...cut} isAnswer={false} />
        </>
      )}
    </Sheet>
  );
}

/** The answer: the cut drawn and named, its measures and area, and its true shape where there is room. */
export function RoundAnswerSheet({ ref, ...cut }: Props) {
  const { m, given, answers } = useTexts(cut);
  const hasShape = cut.section.area > 0;
  return (
    <Sheet ref={ref} title={m.sheet.answer} sentences={[given, ...numbered(answers)]}>
      {(bottom) => (
        <>
          <SideDrawing {...cut} isAnswer />
          {hasShape && SHEET.height - 16 - (bottom + 16) >= SHAPE_ROOM && <ShapeDrawing section={cut.section} top={bottom + 16} />}
        </>
      )}
    </Sheet>
  );
}
