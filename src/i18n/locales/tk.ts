import type { Messages } from '../messages';

export const tk: Messages = {
  pageTitle: 'Kesik 3D: jisimi tekizlik bilen kes',
  heading: 'Jisimi kes, içini gör',
  ask: 'Kesik näçeburçluk bolar?',
  how: 'P, Q, R nokatlardan geçýän tekizlik jisimi kesýär. Ilki çakla, soň kesip göreris.',
  polygons: ['üçburçluk', 'dörtburçluk', 'bäşburçluk', 'altyburçluk'],
  yes: (polygon) => `Dogry, ${polygon}!`,
  no: (polygon) => `Ýok, ${polygon} çykdy`,
  now: (polygon) => `Indi kesik ${polygon}`,
  why: (faces, sides) =>
    `Tekizlik her granda iň köp bir tarap galdyrýar. Bu jisimiň ${faces} grany bar, diýmek, kesikde iň köp ${faces} tarap bolup biler. Şu ýerde ${sides} tarap çykdy.`,
  shapeCaption: 'Kesigiň hakyky şekili, taraplary sm-de',
  shapeLabel: (polygon, lengths) => `Kesigiň hakyky şekili: ${polygon}, taraplary sm-de: ${lengths}`,
  area: (sign, value) => `Meýdany ${sign} ${value} sm²`,
  join: 'Bölekleri birleşdir',
  separate: 'Bölekleri aýyr',
  retry: 'Ýene synap gör',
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
