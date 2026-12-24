import { describe, expect, it } from 'vitest';
import { formatExact, formatNumber } from './format';
import { LANGUAGES, loadLanguage, saveLanguage } from './language';
import { messages } from './messages';

const storageWith = (value: string | null) => () => ({ getItem: () => value }) as unknown as Storage;
const blocked = (): Storage => {
  throw new Error('storage is blocked');
};

describe('formatNumber', () => {
  it.each([
    [46.765, 'tk', '46,8'],
    [46.765, 'ru', '46,8'],
    [46.765, 'en', '46.8'],
    [23, 'tk', '23'],
    [-0.04, 'en', '0'],
  ] as const)('%d in %s is %s', (value, language, expected) => {
    expect(formatNumber(value, language)).toBe(expected);
  });
});

describe('formatExact', () => {
  it.each([
    [0.125, 'tk', '0,125'],
    [-2, 'en', '−2'],
    [-0, 'ru', '0'],
    [13.5, 'en', '13.5'],
  ] as const)('%d in %s is %s', (value, language, expected) => {
    expect(formatExact(value, language)).toBe(expected);
  });
});

describe('saved language', () => {
  it.each(LANGUAGES)('restores %s', (language) => {
    expect(loadLanguage(storageWith(language))).toBe(language);
  });

  it.each([null, '', 'de', 'constructor'])('falls back to Turkmen for %j', (value) => {
    expect(loadLanguage(storageWith(value))).toBe('tk');
  });

  it('works when storage is blocked', () => {
    expect(loadLanguage(blocked)).toBe('tk');
    expect(() => saveLanguage(blocked, 'ru')).not.toThrow();
  });
});

describe('messages', () => {
  it.each(LANGUAGES)('%s has no empty text', (language) => {
    const m = messages[language];
    const { solids, polygons, pointLabel, pointPlace, yes, no, now, why, shapeLabel, area, wrongGuess, sizeNames, sheet, matrix, surface, sequence, chance, round, tools, solution, theory, home, share, tutor, ...texts } = m;
    const all = {
      ...texts,
      ...solids,
      solutionTitle: solution.title,
      ...Object.fromEntries(Object.entries(share).map(([key, text]) => [`share.${key}`, text])),
      ...Object.fromEntries(Object.entries({ ...tutor, ...tutor.problems }).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`tutor.${key}`, text])),
      homeHeading: home.heading,
      homeIntro: home.intro,
      homeLast: home.last,
      homeCaption: home.heroCaption,
      ...Object.fromEntries(Object.entries(home.about).map(([key, text]) => [`home.${key}`, text])),
      theoryHeading: theory.heading + theory.page + theory.source,
      ...theory.kinds,
      ...Object.fromEntries(Object.entries(theory.cards).flatMap(([tool, cards]) => cards.flatMap((card, i) => [[`${tool}${i}.term`, card.term], [`${tool}${i}.text`, card.text]]))),
      ...Object.fromEntries(Object.entries(solution.steps).map(([key, text]) => [`step.${key}`, text])),
      ...sizeNames,
      ...Object.fromEntries(Object.entries(tools).map(([key, text]) => [`tools.${key}`, text])),
      ...Object.fromEntries(Object.entries(matrix).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`matrix.${key}`, text])),
      ...Object.fromEntries(Object.entries(surface).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`surface.${key}`, text])),
      surfacePresets: surface.presets.label + surface.presets.own,
      ...Object.fromEntries(Object.entries(surface.cutAbout).map(([key, text]) => [`cutAbout.${key}`, text])),
      cutNames: Object.values(surface.cuts).join(''),
      cutTexts: surface.levelNote('1') + surface.levelNone('9') + surface.slope('x', 'α', '(1; 2; 3)', '=', '2') + surface.trend.up('x') + surface.trend.down('x') + surface.trend.flat('x'),
      ...Object.fromEntries(Object.entries(surface.presets.names).map(([key, text]) => [`surface.${key}`, text])),
      ...Object.fromEntries(Object.entries(sequence).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`sequence.${key}`, text])),
      sequenceTexts:
        sequence.limitNote('1') + sequence.settled('10', '10') + sequence.notSettled('1000') + sequence.monotony('1000', 'x') + sequence.bounds('0', '2'),
      sequenceAsk: sequence.ask.n0('2', '0,1') + sequence.how('5'),
      ...Object.fromEntries(Object.entries(sequence.ask).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`sequenceAsk.${key}`, text as string])),
      ...Object.fromEntries(
        Object.entries(sequence.reasons).map(([key, text]) => [`reason.${key}`, typeof text === 'string' ? text : (text as (...values: string[]) => string)('1', '2', '3')]),
      ),
      ...Object.fromEntries(
        Object.entries(sequence.sheet).map(([key, text]) => [`sequenceSheet.${key}`, typeof text === 'string' ? text : (text as (...values: string[]) => string)('1', '2')]),
      ),
      verdictNames: Object.values(sequence.verdicts).join(''),
      ...Object.fromEntries(Object.entries(sequence.monotonyWords).map(([key, text]) => [`monotony.${key}`, text])),
      sequencePresets: sequence.presets.label + sequence.presets.own,
      ...Object.fromEntries(Object.entries(sequence.presets.names).map(([key, text]) => [`sequence.${key}`, text])),
      ...Object.fromEntries(Object.entries(chance).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`chance.${key}`, text as string])),
      ...Object.fromEntries(
        [chance.intro.die, chance.intro.coin, chance.things, chance.counts.die, chance.counts.coin, chance.events.die, chance.events.coin, chance.oneDie, ...Object.values(chance.why.die)].flatMap(
          (group, i) => Object.entries(group).map(([key, text]) => [`chance.${i}.${key}`, text]),
        ),
      ),
      ...Object.fromEntries(
        Object.entries({ ...chance.why.coin, ...chance.experiment }).map(([key, text]) => [
          `chanceText.${key}`,
          typeof text === 'string' ? text : (text as (...values: string[]) => string)('8', '7'),
        ]),
      ),
      chanceTask: chance.task.thrown('X') + chance.task.event('X') + chance.task.sum('9') + chance.task.ask.likelier('9', '10'),
      ...Object.fromEntries(
        [chance.task, chance.task.ask, chance.task.orders].flatMap((group, i) =>
          Object.entries(group).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`chanceTask.${i}.${key}`, text as string]),
        ),
      ),
      ...Object.fromEntries(
        Object.entries({ ...chance.sheet, ...chance.sheet.cell, cell: 'x' }).map(([key, text]) => [
          `chanceSheet.${key}`,
          typeof text === 'string' ? text : (text as (...values: string[]) => string)('10', '9'),
        ]),
      ),
      chanceSums: chance.task.sumIs.die(9) + chance.task.sumIs.coin(1) + chance.task.numberIs(6) + Object.values(chance.task.oneThrown).join(''),
      chanceCounts: chance.mn('27', '216'),
      entry: matrix.entryLabel(2, 3),
      ...matrix.modes,
      ...Object.fromEntries(Object.entries(matrix.ask).map(([key, ask]) => [`ask.${key}`, typeof ask === 'string' ? ask : ask('k')])),
      ...Object.fromEntries(Object.entries(matrix.explain).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`explain.${key}`, text])),
      vector: matrix.vector(['1', '2', '3']),
      presetLabel: matrix.presets.label + matrix.presets.own,
      ...matrix.presets.names,
      verdicts: matrix.right('X') + matrix.wrong('X') + matrix.yourGuess('X'),
      explained: matrix.explain.volume('−2', '2') + matrix.explain.volumeSame('1') + matrix.explain.notFlat('2') + matrix.explain.notMirror('2') + matrix.explain.arrow('k', 3, '(1; 2; 3)'),
      ...Object.fromEntries(Object.entries(matrix.sheet).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`matrixSheet.${key}`, text])),
      ...Object.fromEntries(matrix.sheet.questions.map((text, i) => [`question${i}`, text])),
      ...Object.fromEntries(Object.entries(matrix.sheet.shape).map(([key, text]) => [`shape.${key}`, text])),
      matrixAnswers: matrix.sheet.rows(['(1; 0; 0)']) + matrix.sheet.det('2') + matrix.sheet.volume('2'),
      ...Object.fromEntries(Object.entries(sheet).filter(([, text]) => typeof text === 'string')),
      pointOn: sheet.pointOn('P', 'C', 'D', '2,5'),
      sheetResult: sheet.result('XYZ'),
      wrong: wrongGuess('XYZ'),
      ...Object.fromEntries(Object.entries(round).filter(([, text]) => typeof text === 'string').map(([key, text]) => [`round.${key}`, text])),
      ...round.solids,
      ...round.sizeNames,
      ...Object.fromEntries(Object.entries(round.kinds).map(([key, text]) => [`roundKind.${key}`, text])),
      ...Object.fromEntries(Object.entries(round.readout).map(([key, text]) => [`roundReadout.${key}`, text])),
      roundNumbers: round.degrees('30') + round.snapped('63,4') + round.length('3') + round.axes('≈ 3,1', '≈ 2,6') + round.radius('= 4'),
      roundArea: round.area('18π', '56,5') + round.area(null, '25,8'),
      roundRule: round.rule.level + round.rule.less('30', '≈ 63,4') + round.rule.equal('= 45') + round.rule.more('80', '≈ 63,4'),
      roundLabels: round.sideLabel('Konus') + round.shapeLabel('ellips', 'S ≈ 25,8'),
      ...Object.fromEntries(Object.entries(round.task.ask).map(([key, text]) => [`roundAsk.${key}`, text])),
      ...Object.fromEntries(Object.entries(round.task.why.shape).map(([key, text]) => [`roundWhyShape.${key}`, text])),
      roundHow: round.task.how,
      roundWhy: round.task.why.sphere + round.task.why.sphereArea + round.task.why.ellipseArea,
      roundGiven:
        round.task.solid.cone('4', '8') + round.task.solid.cylinder('3', '12') + round.task.solid.sphere('13') +
        round.task.plane.level('3') + round.task.plane.tilted('30', '3') + round.task.plane.upright('1,5') + round.task.plane.centre('5'),
      roundTaskArea: round.task.area('18', true) + round.task.area('18', false),
      ...Object.fromEntries(Object.entries(round.sheet.ask).map(([key, text]) => [`roundSheetAsk.${key}`, text])),
      roundSheet: round.sheet.about + round.sheet.gammaIs('≈ 63,4', 'θ = 30° < γ'),
      ...Object.fromEntries(polygons.entries()),
      point: pointLabel('P'),
      place: pointPlace('A', 'B', '2,5'),
      yes: yes('XYZ'),
      no: no('XYZ'),
      now: now('XYZ'),
      why: why(6, 4),
      shape: shapeLabel('XYZ', '2,5'),
      area: area('≈', '46,8'),
    };
    for (const [key, text] of Object.entries(all)) expect(text.trim(), key).not.toBe('');
    // One question for each numbered answer on the matrix sheet.
    expect(matrix.sheet.questions).toHaveLength(4);
    expect(all.point).toContain('P');
    expect(all.place).toContain('AB');
    expect(all.place).toContain('2,5');
    for (const text of [all.yes, all.no, all.now, all.shape, all.wrong]) expect(text).toContain('XYZ');
    expect(new Set([all.yes, all.no, all.now]).size).toBe(3);
    expect(all.pointOn).toMatch(/P.*CD.*CP = 2,5/);
    const given = sheet.given({ kind: 'cuboid', a: 8, b: 5, c: 4 });
    expect(given).toMatch(/AB = 8 .*BC = 5 .*AA₁ = 4 /);
    expect(all.why).toMatch(/6.*6.*4/);
    expect(all.area).toContain('≈ 46,8');
  });
});
