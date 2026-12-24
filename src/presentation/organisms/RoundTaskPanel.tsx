import type { RoundChoice, RoundTask } from '../../application/roundTask';
import { roundSolution } from '../../application/solution/roundSolution';
import { gammaOf } from '../../domain/roundSolids';
import { useI18n } from '../../i18n/I18nProvider';
import { GuessPanel } from './GuessPanel';

interface Props {
  task: RoundTask;
  guess: number | null;
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** A question about a round solid's cut, then why the answer is so and how to work it out. */
export function RoundTaskPanel({ task, ...rest }: Props) {
  const { m, n } = useI18n();
  const t = m.round;
  const { question, solid, plane, options, correct } = task;

  const say = (choice: RoundChoice): string => {
    switch (choice.kind) {
      case 'curve':
      case 'shape':
        return t.kinds[choice.value];
      case 'length':
        return t.length(n(choice.value));
      case 'area':
        return t.task.area(n(choice.value), choice.withPi);
    }
  };

  function givenText(): string {
    if (solid.kind === 'sphere') return `${t.task.solid.sphere(n(solid.R))} ${t.task.plane.centre(n(Math.abs(plane.at - solid.R)))}`;
    const shown = solid.kind === 'cone' ? t.task.solid.cone(n(solid.r), n(solid.h)) : t.task.solid.cylinder(n(solid.r), n(solid.h));
    const where =
      plane.tilt === 0 ? t.task.plane.level(n(plane.at)) : plane.tilt === 90 ? t.task.plane.upright(n(plane.at)) : t.task.plane.tilted(n(plane.tilt), n(plane.at));
    return `${shown} ${where}`;
  }

  function why(): string {
    const answer = options[correct];
    if (question === 'coneCurve') {
      const gamma = gammaOf(solid) ?? 0;
      if (plane.tilt === 0) return t.rule.level;
      if (Math.abs(plane.tilt - gamma) < 1e-9) return t.rule.equal(n(gamma));
      return plane.tilt < gamma ? t.rule.less(n(plane.tilt), n(gamma)) : t.rule.more(n(plane.tilt), n(gamma));
    }
    if (question === 'sphereRadius') return t.task.why.sphere;
    if (question === 'sectionArea') return solid.kind === 'sphere' ? t.task.why.sphereArea : t.task.why.ellipseArea;
    return answer?.kind === 'shape' ? t.task.why.shape[answer.value] : '';
  }

  const given = givenText();
  return (
    <GuessPanel
      {...rest}
      given={given}
      task={task}
      question={t.task.ask[question]}
      how={t.task.how}
      options={options.map(say)}
      correct={correct}
      solution={roundSolution(task)}
      explanation={why()}
    >
      <p className="given">{given}</p>
    </GuessPanel>
  );
}
