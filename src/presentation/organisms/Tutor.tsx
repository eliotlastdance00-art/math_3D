import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Step } from '../../application/solution/step';
import { useI18n } from '../../i18n/I18nProvider';
import type { TutorRequest } from '../../../worker/src/request';
import { stepText } from '../text/stepText';
import { askTutor, LIMITS, TUTOR_URL, type TutorReply, type TutorTurn } from '../tutor/askTutor';

interface Props {
  /** Only the tools the tutor's server knows; Aýlanma joins it with its own step (design § 8, step 4). */
  tool: TutorRequest['tool'];
  /** The task in words, as on the page: a new one starts a new talk. */
  task: string;
  answer: string;
  steps: readonly Step[];
  /** What the student chose; before that the tutor gives hints only. */
  guess: string | null;
}

/** The talk the server gets: the latest turns that fit, starting with the student's. */
function recent(turns: readonly TutorTurn[]): TutorTurn[] {
  const kept = turns.slice(-LIMITS.turns);
  return kept[0]?.role === 'tutor' ? kept.slice(1) : kept;
}

/**
 * A tutor to ask about the task. It says plainly that an AI answers (Anthropic's and good
 * practice for minors), and it is closed until asked for, like the solution.
 */
export function Tutor({ tool, task, answer, steps, guess }: Props) {
  const { m, language } = useI18n();
  const t = m.tutor;
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [problem, setProblem] = useState<Extract<TutorReply, { ok: false }>['problem'] | null>(null);
  /** A reply to a talk about another task must not land in this one. */
  const talk = useRef(0);

  useEffect(() => {
    talk.current += 1;
    setTurns([]);
    setWaiting(false);
    setProblem(null);
  }, [task]);

  if (!TUTOR_URL) return null;
  const url = TUTOR_URL;

  async function send(text: string) {
    const question = text.trim().slice(0, LIMITS.turn);
    if (!question || waiting) return;
    const asked = [...turns, { role: 'student' as const, text: question }];
    const mine = talk.current;
    setTurns(asked);
    setDraft('');
    setWaiting(true);
    setProblem(null);
    const reply = await askTutor(url, {
      language,
      tool,
      task: task.slice(0, LIMITS.task),
      answer: answer.slice(0, LIMITS.answer),
      steps: steps.slice(0, LIMITS.steps).map((step) => stepText(step, m, language).slice(0, LIMITS.step)),
      guess: guess?.slice(0, LIMITS.answer) ?? null,
      turns: recent(asked),
    });
    if (mine !== talk.current) return;
    setWaiting(false);
    if (reply.ok) setTurns([...asked, { role: 'tutor', text: reply.text.slice(0, LIMITS.turn) }]);
    else setProblem(reply.problem);
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void send(draft);
  };
  const start = guess === null ? t.startBefore : t.startAfter;

  return (
    <details className="tutor">
      <summary>{t.title}</summary>
      <p className="soft">{t.disclosure}</p>
      {turns.length > 0 && (
        <ol className="talk">
          {turns.map((turn, i) => (
            <li key={i} className={`turn-${turn.role}`}>
              <span className="who">{turn.role === 'student' ? t.you : t.ai}</span>
              {turn.text}
            </li>
          ))}
        </ol>
      )}
      <p className="tutor-status" role="status">
        {waiting ? t.thinking : problem ? t.problems[problem] : ''}
      </p>
      {turns.length === 0 && (
        <button type="button" className="text-button" disabled={waiting} onClick={() => void send(start)}>
          {start}
        </button>
      )}
      <form onSubmit={submit}>
        <label>
          {t.label}
          <textarea value={draft} rows={2} maxLength={LIMITS.turn} onChange={(event) => setDraft(event.target.value)} />
        </label>
        <button type="submit" disabled={waiting || !draft.trim()}>
          {t.send}
        </button>
      </form>
    </details>
  );
}
