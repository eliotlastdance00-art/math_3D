import type { SolidSpec } from '../../domain/solids';
import type { Messages } from '../messages';

function given(spec: SolidSpec): string {
  switch (spec.kind) {
    case 'cube':
      return `The edge of a cube is ${spec.a} cm.`;
    case 'cuboid':
      return `In a cuboid, AB = ${spec.a} cm, BC = ${spec.b} cm and AA₁ = ${spec.c} cm.`;
    case 'prism':
      return `A regular triangular prism has base side ${spec.a} cm and height ${spec.h} cm.`;
    case 'pyramid':
      return `A regular square pyramid has base side ${spec.a} cm and height ${spec.h} cm.`;
    case 'tetrahedron':
      return `The edge of a regular tetrahedron is ${spec.a} cm.`;
  }
}

export const en: Messages = {
  pageTitle: 'Cross-sections: cut a solid with a plane',
  heading: 'Cut a solid and look inside',
  ask: 'What shape will the cross-section be?',
  how: 'Points P, Q and R decide the shape: only one plane passes through them. Guess the answer first, then we make the cut.',
  guessGroup: 'My guess:',
  wrongGuess: (polygon) => `Your guess: ${polygon}. To change the shape of the section, move points P, Q and R.`,
  polygons: ['triangle', 'quadrilateral', 'pentagon', 'hexagon'],
  yes: (polygon) => `Correct, a ${polygon}!`,
  no: (polygon) => `No, it is a ${polygon}`,
  now: (polygon) => `Now it is a ${polygon}`,
  why: (faces, sides) =>
    `A plane leaves at most one side on each face. This solid has ${faces} faces, so the section can have at most ${faces} sides. Here it has ${sides}.`,
  shapeCaption: 'True shape of the section, sides in cm',
  shapeLabel: (polygon, lengths) => `True shape of the section: ${polygon}, sides in cm: ${lengths}`,
  area: (sign, value) => `Area ${sign} ${value} cm²`,
  join: 'Join the pieces',
  separate: 'Separate the pieces',
  newTask: 'New task',
  tip: 'Rotate the solid. Slide points P, Q and R along the edges.',
  sizeGroup: 'Sizes',
  sizeNames: { edge: 'Edge', baseSide: 'Base side', height: 'Height', length: 'Length', width: 'Width' },
  sizeHint: 'A size must be a whole number from 2 to 20 cm.',
  unit: 'cm',
  solidGroup: 'Solid',
  solids: { cube: 'Cube', cuboid: 'Cuboid', prism: 'Prism', pyramid: 'Pyramid', tetrahedron: 'Tetrahedron' },
  turnLabel: 'Rotate the solid: use the arrow keys',
  pointLabel: (name) => `Point ${name}`,
  pointPlace: (from, to, distance) => `Edge ${from}${to}, ${distance} cm from vertex ${from}`,
  languageGroup: 'Language',
  toolGroup: 'Tools',
  tools: { kesik: 'Cross-sections', matrisa: 'Matrices', funksiya: 'Functions' },
  matrix: {
    pageTitle: 'Matrices: how a matrix changes space',
    heading: 'How a matrix changes space',
    intro: 'The columns of the matrix show where i, j and k go. Change the numbers and watch the cube.',
    fieldsGroup: 'Matrix A',
    entryLabel: (row, column) => `Row ${row}, column ${column}`,
    entryHint: 'Type a number from −10 to 10 in steps of 0.5.',
    slider: 'From the first cube to the new one',
    start: 'first',
    end: 'new',
    play: 'Show the change',
    turnLabel: 'Turn the picture: use the arrow keys',
    tip: 'Turn the picture. Use the slider to go from the first cube to the new one.',
    modeGroup: 'Mode',
    modes: { task: 'Task', free: 'Free' },
    ask: {
      volume: 'How many times will the volume of the cube change?',
      flat: 'Will the cube go flat?',
      mirror: 'Will the cube turn inside out, like a mirror image?',
      arrow: (basis) => `Where will ${basis} go?`,
    },
    how: 'Guess the answer first, then watch how the matrix changes the cube.',
    yes: 'Yes',
    no: 'No',
    vector: (values) => `(${values.join(', ')})`,
    right: (answer) => `Correct, ${answer}!`,
    wrong: (answer) => `No, the answer is ${answer}`,
    yourGuess: (guess) => `Your guess: ${guess}.`,
    presets: {
      label: 'Ready-made examples',
      own: 'My own matrix',
      names: {
        identity: 'Identity matrix (E)',
        turn: 'Turn by 90° about the z axis',
        stretch: 'Stretch along x by 2',
        shear: 'Shear',
        mirror: 'Mirror in the xy plane',
        projection: 'Projection onto the xy plane',
      },
    },
    explain: {
      volume: (det, factor) => `det A = ${det}, so the volume is multiplied by |det A| = ${factor}.`,
      volumeFlat: 'det A = 0: the cube goes flat and has no volume left.',
      mirrorNote: 'det A is negative, so the cube turns inside out, like a mirror image.',
      notFlat: (det) => `det A = ${det}, not zero: the cube does not go flat.`,
      notMirror: (det) => `det A = ${det} is positive: the cube is not mirrored.`,
      arrow: (basis, index, vector) => `${basis} goes to column ${index} of the matrix: ${vector}. The column, not the row.`,
    },
    sheet: {
      about: 'The matrix A on the screen goes onto the sheet. Turn the picture, and it looks the same on paper.',
      group: 'Group',
      given: 'The edges of the cube are i, j, k. The matrix A changes the cube:',
      rows: (rows) => `Rows of A: ${rows.join(', ')}.`,
      questions: [
        '1. Find det A.',
        '2. By what factor does the volume of the cube change?',
        '3. Does the cube become flat? Is it turned inside out, as in a mirror?',
        '4. Find A·i, A·j, A·k and draw the new cube on the drawing.',
      ],
      det: (det) => `1. det A = ${det}.`,
      volume: (factor) => `2. The volume is multiplied by |det A| = ${factor}.`,
      volumeFlat: '2. No volume is left: det A = 0.',
      shape: {
        flat: '3. The cube becomes flat.',
        mirror: '3. Not flat. det A < 0, so the cube is turned inside out, as in a mirror.',
        kept: '3. Neither flat nor turned inside out: det A > 0.',
      },
      columns: '4. The answer is the columns of the matrix:',
    },
  },
  surface: {
    pageTitle: 'Functions: the graph of a function of two variables',
    heading: 'The graph of a function of two variables',
    intro: 'The graph of z = f(x, y) is a surface. Type a formula or pick an example, then turn the picture.',
    formulaLabel: 'Formula of the function z = f(x, y)',
    formulaHint: 'The formula cannot be read. For example: x^2 + y^2, sin(x) cos(y), e^(-x^2-y^2).',
    turnLabel: 'Turn the picture: use the arrow keys',
    tip: 'Turn the picture: the top of the surface is green, the underside red.',
    presets: {
      label: 'Examples',
      own: 'My own function',
      names: {
        bowl: 'Paraboloid: x² + y²',
        saddle: 'Hyperbolic paraboloid: x² − y²',
        oval: 'Elliptic paraboloid: x² + 4y²',
        plane: 'Plane: x + y',
        hill: 'e^(−x² − y²)',
        cone: 'Cone: √(x² + y²)',
        waves: 'sin x + cos y',
        book: 'From the textbook: x² sin y',
      },
    },
  },
  sheet: {
    link: 'For teachers: worksheet',
    heading: 'Worksheet',
    about: 'The solid and the points above go onto the sheet. Turn the solid, and it looks the same on paper.',
    pupil: 'Name',
    className: 'Class',
    task: 'Task',
    answer: 'Answer',
    given,
    pointOn: (point, from, to, distance) => `Point ${point} is on edge ${from}${to}, ${from}${point} = ${distance} cm.`,
    build: '1. Construct the section through P, Q and R.',
    find: '2. Find the area of the section.',
    result: (polygon) => `The section is a ${polygon}.`,
    showAnswer: 'Show the answer',
    showTask: 'Show the task',
    print: 'Print the task',
    save: 'Save the task as a picture',
    printAnswer: 'Print the answer',
    saveAnswer: 'Save the answer as a picture',
    failed: 'The picture could not be made. Try printing, or open the page in another browser.',
  },
};
