import type { SolidSpec } from '../../domain/solids';
import type { Messages } from '../messages';

function given(spec: SolidSpec): string {
  switch (spec.kind) {
    case 'cube':
      return `Kubuň gapyrgasy ${spec.a} sm.`;
    case 'cuboid':
      return `Gönüburçly parallelepipedde AB = ${spec.a} sm, BC = ${spec.b} sm, AA₁ = ${spec.c} sm.`;
    case 'prism':
      return `Dogry üçburçly prizmanyň esasynyň tarapy ${spec.a} sm, beýikligi ${spec.h} sm.`;
    case 'pyramid':
      return `Dogry dörtburçly piramidanyň esasynyň tarapy ${spec.a} sm, beýikligi ${spec.h} sm.`;
    case 'tetrahedron':
      return `Dogry tetraedriň gapyrgasy ${spec.a} sm.`;
  }
}

export const tk: Messages = {
  pageTitle: 'Kesik: jisimi tekizlik bilen kes',
  heading: 'Jisimi kes, içini gör',
  ask: 'Kesik näçeburçluk bolar?',
  how: 'Kesigiň şeklini P, Q, R nokatlar kesgitleýär: olardan diňe bir tekizlik geçýär. Ilki jogabyny çakla, soň kesip göreris.',
  guessGroup: 'Meniň çaklamam:',
  wrongGuess: (polygon) => `Seniň çaklamaň: ${polygon}. Kesigiň şeklini üýtgetmek üçin P, Q, R nokatlary süýşür.`,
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
  newTask: 'Täze ýumuş',
  tip: 'Jisimi aýla. P, Q, R nokatlary gapyrga boýunça süýşür.',
  sizeGroup: 'Ölçegler',
  sizeNames: { edge: 'Gapyrgasy', baseSide: 'Esasynyň tarapy', height: 'Beýikligi', length: 'Uzynlygy', width: 'Ini' },
  sizeHint: 'Ölçeg 2-den 20 sm çenli bitin san bolmaly.',
  unit: 'sm',
  solidGroup: 'Jisim',
  solids: { cube: 'Kub', cuboid: 'Parallelepiped', prism: 'Prizma', pyramid: 'Piramida', tetrahedron: 'Tetraedr' },
  turnLabel: 'Jisimi aýlamak: ok düwmelerini ulan',
  pointLabel: (name) => `${name} nokat`,
  pointPlace: (from, to, distance) => `${from}${to} gapyrga, ${from} depeden ${distance} sm`,
  languageGroup: 'Dil',
  toolGroup: 'Gurallar',
  tools: { kesik: 'Kesik', matrisa: 'Matrisa', funksiya: 'Funksiýa' },
  matrix: {
    pageTitle: 'Matrisa: matrisa giňişligi nähili üýtgedýär',
    heading: 'Matrisa giňişligi nähili üýtgedýär',
    intro: 'Matrisanyň sütünleri i, j, k ortlarynyň nirä geçýändigini görkezýär. Sanlary üýtget we kubuň nähili üýtgeýändigine seret.',
    fieldsGroup: 'A matrisa',
    entryLabel: (row, column) => `${row}-nji setir, ${column}-nji sütün`,
    entryHint: '−10-dan 10-a çenli san ýaz, ädimi 0,5.',
    slider: 'Başky kubdan täze kuba',
    start: 'başky',
    end: 'täze',
    play: 'Geçişi görkez',
    turnLabel: 'Suraty aýlamak: ok düwmelerini ulan',
    tip: 'Suraty aýla. Süýşüriji bilen başky kubdan täze kuba geç.',
    modeGroup: 'Tertip',
    modes: { task: 'Ýumuş', free: 'Erkin' },
    ask: {
      volume: 'Kubuň göwrümi näçe esse üýtgär?',
      flat: 'Kub ýasy bolarmy?',
      mirror: 'Kub aýna şekili ýaly öwrülermi?',
      arrow: (basis) => `${basis} nirä geçer?`,
    },
    how: 'Ilki jogabyny çakla, soň matrisanyň kuby nähili üýtgedýändigine seret.',
    yes: 'Hawa',
    no: 'Ýok',
    vector: (values) => `(${values.join('; ')})`,
    right: (answer) => `Dogry, ${answer}!`,
    wrong: (answer) => `Ýok, jogaby: ${answer}`,
    yourGuess: (guess) => `Seniň çaklamaň: ${guess}.`,
    presets: {
      label: 'Taýýar mysallar',
      own: 'Öz matrisam',
      names: {
        identity: 'Birlik matrisa (E)',
        turn: 'z okuň daşyndan 90° aýlamak',
        stretch: 'x oky boýunça 2 esse süýndürmek',
        shear: 'Gyşartmak',
        mirror: 'xy tekizligine görä aýna şekili',
        projection: 'xy tekizligine proýeksiýa',
      },
    },
    explain: {
      volume: (det, factor) => `det A = ${det}, şonuň üçin göwrüm |det A| = ${factor} esse üýtgeýär.`,
      volumeFlat: 'det A = 0: kub ýasy bolýar, göwrümi galmaýar.',
      mirrorNote: 'det A otrisatel bolany üçin kub aýna şekili ýaly öwrülýär: içi daşyna çykýar.',
      notFlat: (det) => `det A = ${det}, nola deň däl: kub ýasy bolmaýar.`,
      notMirror: (det) => `det A = ${det} položitel: kub aýna şekili ýaly öwrülmeýär.`,
      arrow: (basis, index, vector) => `${basis} matrisanyň ${index}-nji sütünine geçýär: ${vector}. Setir däl-de, sütün.`,
    },
    sheet: {
      about: 'Ekrandaky A matrisa kagyza geçýär. Suraty nähili aýlasaň, kagyzda hem şeýle çykar.',
      group: 'Topary',
      given: 'Kubuň gapyrgalary i, j, k ortlar. A matrisa kuby üýtgedýär:',
      rows: (rows) => `A-nyň setirleri: ${rows.join(', ')}.`,
      questions: [
        '1. det A-ny hasapla.',
        '2. Kubuň göwrümi näçe esse üýtgeýär?',
        '3. Kub ýasy bolýarmy? Aýna şekili ýaly öwrülýärmi?',
        '4. A·i, A·j, A·k-ny tap we täze kuby çyzgyda çyz.',
      ],
      det: (det) => `1. det A = ${det}.`,
      volume: (factor) => `2. Göwrüm |det A| = ${factor} esse üýtgeýär.`,
      volumeFlat: '2. Göwrüm galmaýar: det A = 0.',
      shape: {
        flat: '3. Kub ýasy bolýar.',
        mirror: '3. Ýasy bolmaýar. det A < 0, şonuň üçin aýna şekili ýaly öwrülýär.',
        kept: '3. Ýasy hem bolmaýar, aýna şekili ýaly hem öwrülmeýär: det A > 0.',
      },
      columns: '4. Jogap matrisanyň sütünleri:',
    },
  },
  surface: {
    pageTitle: 'Funksiýa: iki üýtgeýänli funksiýanyň grafigi',
    heading: 'Iki üýtgeýänli funksiýanyň grafigi',
    intro: 'z = f(x, y) funksiýanyň grafigi üstdir. Formulany ýaz ýa-da mysal saýla, soň suraty aýla.',
    formulaLabel: 'z = f(x, y) funksiýanyň formulasy',
    formulaHint: 'Formulany okap bolmady. Mysal: x^2 + y^2, sin(x) cos(y), e^(-x^2-y^2).',
    turnLabel: 'Suraty aýlamak: ok düwmelerini ulan',
    tip: 'Suraty aýla: üstüň ýokarsy ýaşyl, aşagy gyzyl.',
    presets: {
      label: 'Taýýar mysallar',
      own: 'Öz funksiýam',
      names: {
        bowl: 'Paraboloid: x² + y²',
        saddle: 'Giperbolik paraboloid: x² − y²',
        oval: 'Elliptik paraboloid: x² + 4y²',
        plane: 'Tekizlik: x + y',
        hill: 'e^(−x² − y²)',
        cone: 'Konus: √(x² + y²)',
        waves: 'sin x + cos y',
        book: 'Kitapdaky mysal: x² sin y',
      },
    },
  },
  sheet: {
    link: 'Mugallym üçin: ýumuş kagyzy',
    heading: 'Ýumuş kagyzy',
    about: 'Ýokardaky jisim we nokatlar kagyza geçýär. Jisimi nähili öwürseň, kagyzda hem şeýle çykar.',
    pupil: 'Ady, familiýasy',
    className: 'Synpy',
    task: 'Ýumuş',
    answer: 'Jogap',
    given,
    pointOn: (point, from, to, distance) => `${point} nokat ${from}${to} gapyrgada, ${from}${point} = ${distance} sm.`,
    build: '1. P, Q, R nokatlardan geçýän kesigi gur.',
    find: '2. Kesigiň meýdanyny tap.',
    result: (polygon) => `Kesik: ${polygon}.`,
    showAnswer: 'Jogaby görkez',
    showTask: 'Ýumşy görkez',
    print: 'Ýumşy çap et',
    save: 'Ýumşy surat edip al',
    printAnswer: 'Jogaby çap et',
    saveAnswer: 'Jogaby surat edip al',
    failed: 'Surat taýýar bolmady. Çap edip gör ýa-da sahypany başga brauzerde aç.',
  },
};
