import type { Messages } from '../messages';

export const tk: Messages = {
  pageTitle: 'Kesik 3D: jisimi tekizlik bilen kes',
  heading: 'Jisimi kes, içini gör',
  intro: 'Kuby, prizmany ýa-da piramidany tekizlik bilen kesip, kesigiň nähili şekil bolýandygyny görersiň.',
  cutSoon: 'Kesmek indiki ädimde goşular.',
  tip: 'Jisimi aýla. P, Q, R nokatlary gapyrga boýunça süýşür.',
  sceneLoading: '3D sahna ýüklenýär…',
  noScene: '3D sahna açylmady. Sahypany täzeden aç ýa-da başga brauzerde synap gör.',
  solidGroup: 'Jisim',
  solids: { cube: 'Kub', cuboid: 'Parallelepiped', prism: 'Prizma', pyramid: 'Piramida', tetrahedron: 'Tetraedr' },
  turnLabel: 'Jisimi aýlamak: ok düwmelerini ulan',
  pointLabel: (name) => `${name} nokat`,
  pointPlace: (from, to, distance) => `${from}${to} gapyrga, ${from} depeden ${distance} sm`,
  languageGroup: 'Dil',
};
