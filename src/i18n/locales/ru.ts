import type { Messages } from '../messages';

export const ru: Messages = {
  pageTitle: 'Kesik 3D: рассеки тело плоскостью',
  heading: 'Разрежь тело и загляни внутрь',
  intro: 'Рассеки куб, призму или пирамиду плоскостью и посмотри, какая фигура получится в сечении.',
  cutSoon: 'Разрез появится на следующем шаге.',
  tip: 'Вращай тело. Передвигай точки P, Q, R по рёбрам.',
  sceneLoading: 'Трёхмерная сцена загружается…',
  noScene: 'Трёхмерная сцена не открылась. Перезагрузи страницу или попробуй другой браузер.',
  solidGroup: 'Тело',
  solids: { cube: 'Куб', cuboid: 'Параллелепипед', prism: 'Призма', pyramid: 'Пирамида', tetrahedron: 'Тетраэдр' },
  turnLabel: 'Вращение тела: используй клавиши со стрелками',
  pointLabel: (name) => `Точка ${name}`,
  pointPlace: (from, to, distance) => `Ребро ${from}${to}, ${distance} см от вершины ${from}`,
  languageGroup: 'Язык',
};
