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
  tools: { kesik: 'Cross-sections', matrisa: 'Matrices' },
  matrix: {
    pageTitle: 'Matrices: how a matrix changes space',
    soon:
      'This part is being built. You will type the numbers of a matrix and see how space changes: the cube stretches, turns or goes flat.',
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
