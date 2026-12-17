import type { Messages } from '../messages';

export const en: Messages = {
  pageTitle: 'Kesik 3D: cut a solid with a plane',
  heading: 'Cut a solid and look inside',
  ask: 'What shape will the cross-section be?',
  how: 'The plane through P, Q and R cuts the solid. Guess first, then we make the cut.',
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
  retry: 'Try again',
  tip: 'Rotate the solid. Slide points P, Q and R along the edges.',
  sceneLoading: 'The 3D scene is loading…',
  noScene: 'The 3D scene did not open. Reload the page or try another browser.',
  solidGroup: 'Solid',
  solids: { cube: 'Cube', cuboid: 'Cuboid', prism: 'Prism', pyramid: 'Pyramid', tetrahedron: 'Tetrahedron' },
  turnLabel: 'Rotate the solid: use the arrow keys',
  pointLabel: (name) => `Point ${name}`,
  pointPlace: (from, to, distance) => `Edge ${from}${to}, ${distance} cm from vertex ${from}`,
  languageGroup: 'Language',
};
