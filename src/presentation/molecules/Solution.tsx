import type { Step } from '../../application/solution/step';
import { withDecimalMark } from '../../i18n/format';
import { useI18n } from '../../i18n/I18nProvider';

interface Props {
  steps: readonly Step[];
  /** Tells whether it is open, where the picture shows the steps too. */
  onToggle?: (open: boolean) => void;
}

/** The answer worked out step by step, closed until asked for: the student may try first. */
export function Solution({ steps, onToggle }: Props) {
  const { m, language } = useI18n();
  return (
    <details className="solution" onToggle={(event) => onToggle?.(event.currentTarget.open)}>
      <summary>{m.solution.title}</summary>
      <ol>
        {steps.map(({ name, math }, i) => (
          <li key={i}>
            {m.solution.steps[name]}
            {math.map((line, j) => (
              <span key={j} className="working">
                {withDecimalMark(line, language)
                  .split('  ')
                  .map((part, k) => (
                    <span key={k}>{part} </span>
                  ))}
              </span>
            ))}
          </li>
        ))}
      </ol>
    </details>
  );
}
