import type { Messages } from '../messages';

export const en: Messages = {
  pageTitle: 'Kesik 3D: cut a solid with a plane',
  heading: 'Cut a solid and look inside',
  intro: 'Cut a cube, a prism or a pyramid with a plane and see the shape of the cross-section.',
  cutSoon: 'Cutting comes in the next step.',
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
