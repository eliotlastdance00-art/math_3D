import { useRef } from 'react';
import { VALUES } from '../../application/chanceEvents';
import { useI18n } from '../../i18n/I18nProvider';
import { ShareTask } from '../molecules/ShareTask';
import { taskAddress } from '../navigation/taskLink';
import { MODES, ModeSwitch } from '../molecules/ModeSwitch';
import { ChanceControls } from '../organisms/ChanceControls';
import { ChanceTaskPanel } from '../organisms/ChanceTaskPanel';
import { Experiment } from '../organisms/Experiment';
import { SiteHeader } from '../organisms/SiteHeader';
import { Theory } from '../organisms/Theory';
import { Worksheets } from '../organisms/Worksheets';
import { TurningStage } from '../organisms/TurningStage';
import { OutcomeScene } from '../scene/OutcomeScene';
import { fraction, reasonOf, side, whole, whyOf, written } from '../text/chanceText';
import { ChanceAnswerSheet, ChanceTaskSheet } from '../worksheet/ChanceSheets';
import { useChanceModel } from './useChanceModel';
import { usePinnedStage } from './usePinnedStage';

/** Same layout as the other tools: all the outcomes on the left, the task or the event on the right. */
export function ChancePage() {
  const { m, exact } = useI18n();
  const t = m.chance;
  const model = useChanceModel();
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  usePinnedStage(column);
  const { setup, chance, task } = model;
  const inside = model.all.filter(model.isInside);
  // The sheet holds what is on the screen; it gives nothing away by itself, so it does not wait for the guess.
  const sheet = { setup, compared: model.mode === 'task' ? task.compared : null };
  const asFraction = (part: number, all: number) => fraction(part, all, exact);
  const compared = task.compared?.map(String) ?? [];

  return (
    <>
      <div className="home lab-page chance-page">
        <div className="stage" ref={column}>
          <SiteHeader tool="ahtimallyk" />
          <TurningStage ref={stage} view={model.view} onView={model.turnTo} label={m.surface.turnLabel}>
            {(size) => (
              <OutcomeScene
                box={model.box}
                names={VALUES[setup.thing].map((value) => side(t, setup, value))}
                all={model.all}
                isInside={model.isInside}
                last={model.last}
                view={model.view}
                size={size}
              />
            )}
          </TurningStage>
          <p className="tip">{model.isHidden ? t.task.tip : t.tip}</p>
        </div>
        <main>
          <h1>{t.heading}</h1>
          <ModeSwitch label={m.matrix.modeGroup} options={MODES} names={m.matrix.modes} value={model.mode} onChange={model.choose} />
          {model.mode === 'task' ? (
            <>
              <ChanceTaskPanel task={task} guess={model.guess} chance={chance} reason={reasonOf(t, setup, task.compared, inside, chance.n)} onGuess={model.answer} onNewTask={model.newTask} />
              {!model.isHidden && task.compared && (
                <ModeSwitch
                  label={t.task.shownGroup}
                  options={compared}
                  names={Object.fromEntries(compared.map((sum) => [sum, t.task.sum(sum)]))}
                  value={String(setup.sum)}
                  onChange={(sum) => model.chooseSum(Number(sum))}
                />
              )}
            </>
          ) : (
            <>
              <p>{whole(t.intro[setup.thing][setup.count])}</p>
              <ChanceControls
                setup={setup}
                onThing={model.chooseThing}
                onCount={model.chooseCount}
                onEvent={model.chooseEvent}
                onSum={model.chooseSum}
              />
            </>
          )}
          {!model.isHidden && (
            <>
              <div aria-live="polite">
                <p className="chance-value">P(A) = m/n = {asFraction(chance.m, chance.n)}</p>
                <p>{whole(t.mn(String(chance.m), String(chance.n)))}</p>
              </div>
              {model.mode === 'free' && <p>{whole(whyOf(t, setup, inside, chance.n))}</p>}
              <Experiment
                path={model.path}
                probability={chance.m / chance.n}
                last={model.last && whole(written(t, setup, model.last))}
                fraction={asFraction}
                onThrow={model.throwTimes}
                onClear={model.clear}
              />
            </>
          )}
          {model.mode === 'task' && <ShareTask key={model.seed} address={model.seed === null ? location.origin + location.pathname + '#ahtimallyk' : taskAddress({ tool: 'ahtimallyk', seed: model.seed })} />}
          <a className="sheet-link" href="#worksheet">
            {m.sheet.link}
          </a>
          <Theory tool="ahtimallyk" />
        </main>
      </div>
      <Worksheets
        about={t.sheet.about}
        files={{ task: 'ahtimallyk-yumus.png', answer: 'ahtimallyk-jogap.png' }}
        task={(ref) => <ChanceTaskSheet ref={ref} {...sheet} />}
        answer={(ref) => <ChanceAnswerSheet ref={ref} {...sheet} />}
      />
    </>
  );
}
