import { useRef } from 'react';
import { PRESETS } from '../../application/presets';
import { useI18n } from '../../i18n/I18nProvider';
import { ShareTask } from '../molecules/ShareTask';
import { taskAddress } from '../navigation/taskLink';
import { determinant } from '../../domain/matrix';
import { effectSentence } from '../text/effectSentence';
import { MatrixFields } from '../molecules/MatrixFields';
import { MODES, ModeSwitch } from '../molecules/ModeSwitch';
import { PresetPicker } from '../molecules/PresetPicker';
import { TransitionControl } from '../molecules/TransitionControl';
import { MatrixStage } from '../organisms/MatrixStage';
import { MatrixTaskPanel } from '../organisms/MatrixTaskPanel';
import { SiteHeader } from '../organisms/SiteHeader';
import { Theory } from '../organisms/Theory';
import { Worksheets } from '../organisms/Worksheets';
import { MatrixAnswerSheet, MatrixTaskSheet } from '../worksheet/MatrixSheets';
import { useMatrixModel } from './useMatrixModel';
import { usePinnedStage } from './usePinnedStage';

const PRESET_NAMES = PRESETS.map(({ name }) => name);

/** Same layout as Kesik: the picture on the left, the matrix on the right. On a phone the picture stays in sight. */
export function MatrixPage() {
  const { m, exact } = useI18n();
  const model = useMatrixModel();
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  usePinnedStage(column);

  return (
    <>
      <div className="home lab-page">
        <div className="stage" ref={column}>
          <SiteHeader tool="matrisa" />
          <MatrixStage
            ref={stage}
            matrix={model.shown}
            showStart={model.progress > 0}
            frame={model.frame}
            view={model.view}
            onView={model.turnTo}
          />
          <TransitionControl
            value={model.progress}
            label={m.matrix.slider}
            start={m.matrix.start}
            end={m.matrix.end}
            play={m.matrix.play}
            onChange={model.scrub}
            onPlay={model.replay}
            disabled={!model.canScrub}
          />
          <p className="tip">{model.canScrub ? m.matrix.tip : m.matrix.tipTask}</p>
        </div>
        <main>
          <h1>{m.matrix.heading}</h1>
          <ModeSwitch label={m.matrix.modeGroup} options={MODES} names={m.matrix.modes} value={model.mode} onChange={model.choose} />
          {model.mode === 'task' ? (
            <MatrixTaskPanel task={model.task} guess={model.guess} onGuess={model.answer} onNewTask={model.newTask} />
          ) : (
            <>
              <p>{m.matrix.intro}</p>
              <PresetPicker
                label={m.matrix.presets.label}
                own={m.matrix.presets.own}
                options={PRESET_NAMES}
                names={m.matrix.presets.names}
                value={model.preset}
                onPick={model.pick}
              />
              <MatrixFields matrix={model.matrix} onChange={model.change} />
              <p className="readout" aria-live="polite">
                {effectSentence(m.matrix, exact, determinant(model.matrix))}
              </p>
            </>
          )}
          {model.mode === 'task' && <ShareTask key={model.seed} address={taskAddress({ tool: 'matrisa', seed: model.seed })} />}
          <a className="sheet-link" href="#worksheet">
            {m.sheet.link}
          </a>
          <Theory tool="matrisa" />
        </main>
      </div>
      <Worksheets
        about={m.matrix.sheet.about}
        files={{ task: 'matrisa-yumus.png', answer: 'matrisa-jogap.png' }}
        task={(ref) => <MatrixTaskSheet ref={ref} matrix={model.matrix} frame={model.fullFrame} view={model.view} />}
        answer={(ref) => <MatrixAnswerSheet ref={ref} matrix={model.matrix} frame={model.fullFrame} view={model.view} />}
      />
    </>
  );
}
