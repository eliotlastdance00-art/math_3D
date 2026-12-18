import type { SolidSpec } from '../../domain/solids';
import type { Messages } from '../messages';

function given(spec: SolidSpec): string {
  switch (spec.kind) {
    case 'cube':
      return `Ребро куба равно ${spec.a} см.`;
    case 'cuboid':
      return `В прямоугольном параллелепипеде AB = ${spec.a} см, BC = ${spec.b} см, AA₁ = ${spec.c} см.`;
    case 'prism':
      return `Сторона основания правильной треугольной призмы ${spec.a} см, высота ${spec.h} см.`;
    case 'pyramid':
      return `Сторона основания правильной четырёхугольной пирамиды ${spec.a} см, высота ${spec.h} см.`;
    case 'tetrahedron':
      return `Ребро правильного тетраэдра равно ${spec.a} см.`;
  }
}

export const ru: Messages = {
  pageTitle: 'Сечения: рассеки тело плоскостью',
  heading: 'Разрежь тело и загляни внутрь',
  ask: 'Какой многоугольник получится в сечении?',
  how: 'Форму сечения задают точки P, Q, R: через них проходит только одна плоскость. Сначала угадай ответ, потом разрежем.',
  guessGroup: 'Мой ответ:',
  wrongGuess: (polygon) => `Твой ответ: ${polygon}. Чтобы изменить форму сечения, передвинь точки P, Q, R.`,
  polygons: ['треугольник', 'четырёхугольник', 'пятиугольник', 'шестиугольник'],
  yes: (polygon) => `Верно, ${polygon}!`,
  no: (polygon) => `Нет, получился ${polygon}`,
  now: (polygon) => `Теперь в сечении ${polygon}`,
  why: (faces, sides) =>
    `На каждой грани плоскость оставляет не больше одной стороны. У этого тела ${faces} ${faces < 5 ? 'грани' : 'граней'}, значит, в сечении может быть не больше ${faces} сторон. Здесь число сторон равно ${sides}.`,
  shapeCaption: 'Истинная форма сечения, стороны в см',
  shapeLabel: (polygon, lengths) => `Истинная форма сечения: ${polygon}, стороны в см: ${lengths}`,
  area: (sign, value) => `Площадь ${sign} ${value} см²`,
  join: 'Соединить части',
  separate: 'Раздвинуть части',
  newTask: 'Новая задача',
  tip: 'Вращай тело. Передвигай точки P, Q, R по рёбрам.',
  sizeGroup: 'Размеры',
  sizeNames: { edge: 'Ребро', baseSide: 'Сторона основания', height: 'Высота', length: 'Длина', width: 'Ширина' },
  sizeHint: 'Размер должен быть целым числом от 2 до 20 см.',
  unit: 'см',
  solidGroup: 'Тело',
  solids: { cube: 'Куб', cuboid: 'Параллелепипед', prism: 'Призма', pyramid: 'Пирамида', tetrahedron: 'Тетраэдр' },
  turnLabel: 'Вращение тела: используй клавиши со стрелками',
  pointLabel: (name) => `Точка ${name}`,
  pointPlace: (from, to, distance) => `Ребро ${from}${to}, ${distance} см от вершины ${from}`,
  languageGroup: 'Язык',
  toolGroup: 'Инструменты',
  tools: { kesik: 'Сечения', matrisa: 'Матрицы' },
  matrix: {
    pageTitle: 'Матрицы: как матрица меняет пространство',
    heading: 'Как матрица меняет пространство',
    intro: 'Столбцы матрицы показывают, куда переходят орты i, j, k. Меняй числа и смотри, как меняется куб.',
    fieldsGroup: 'Матрица A',
    entryLabel: (row, column) => `Строка ${row}, столбец ${column}`,
    entryHint: 'Введи число от −10 до 10 с шагом 0,5.',
    slider: 'От исходного куба к новому',
    start: 'исходный',
    end: 'новый',
    play: 'Показать переход',
    turnLabel: 'Поворот рисунка: стрелки на клавиатуре',
    tip: 'Вращай рисунок. Ползунком переходи от исходного куба к новому.',
    modeGroup: 'Режим',
    modes: { task: 'Задача', free: 'Свободно' },
    ask: {
      volume: 'Во сколько раз изменится объём куба?',
      flat: 'Станет ли куб плоским?',
      mirror: 'Вывернется ли куб, как в зеркале?',
      arrow: (basis) => `Куда перейдёт ${basis}?`,
    },
    how: 'Сначала угадай ответ, потом посмотри, как матрица меняет куб.',
    yes: 'Да',
    no: 'Нет',
    vector: (values) => `(${values.join('; ')})`,
    right: (answer) => `Верно, ${answer}!`,
    wrong: (answer) => `Нет, ответ: ${answer}`,
    yourGuess: (guess) => `Твой ответ: ${guess}.`,
    presets: {
      label: 'Готовые примеры',
      own: 'Своя матрица',
      names: {
        identity: 'Единичная матрица (E)',
        turn: 'Поворот на 90° вокруг оси z',
        stretch: 'Растяжение вдоль оси x в 2 раза',
        shear: 'Сдвиг',
        mirror: 'Отражение относительно плоскости xy',
        projection: 'Проекция на плоскость xy',
      },
    },
    explain: {
      volume: (det, factor) => `det A = ${det}, поэтому объём умножается на |det A| = ${factor}.`,
      volumeFlat: 'det A = 0: куб становится плоским, объёма не остаётся.',
      mirrorNote: 'det A отрицательный, поэтому куб выворачивается, как в зеркале.',
      notFlat: (det) => `det A = ${det}, не ноль: куб не становится плоским.`,
      notMirror: (det) => `det A = ${det} положительный: куб не выворачивается.`,
      arrow: (basis, index, vector) => `${basis} переходит в ${index}-й столбец матрицы: ${vector}. Столбец, а не строка.`,
    },
  },
  sheet: {
    link: 'Для учителя: лист с задачей',
    heading: 'Лист с задачей',
    about: 'Тело и точки сверху переходят на лист. Как повернёшь тело, так оно и будет выглядеть на листе.',
    pupil: 'Имя, фамилия',
    className: 'Класс',
    task: 'Задача',
    answer: 'Ответ',
    given,
    pointOn: (point, from, to, distance) => `Точка ${point} на ребре ${from}${to}, ${from}${point} = ${distance} см.`,
    build: '1. Построй сечение, проходящее через точки P, Q, R.',
    find: '2. Найди площадь сечения.',
    result: (polygon) => `Сечение: ${polygon}.`,
    showAnswer: 'Показать ответ',
    showTask: 'Показать задачу',
    print: 'Напечатать задачу',
    save: 'Сохранить задачу картинкой',
    printAnswer: 'Напечатать ответ',
    saveAnswer: 'Сохранить ответ картинкой',
    failed: 'Картинка не получилась. Попробуй напечатать или открой страницу в другом браузере.',
  },
};
