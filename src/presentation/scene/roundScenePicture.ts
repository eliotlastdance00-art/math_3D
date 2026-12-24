import { toSpace, type RoundPlane, type RoundSection, type RoundSolid } from '../../domain/roundSolids';
import { add, dot, scale, sub, type Vec3 } from '../../domain/vector';
import { lightOn } from './look';
import { removedSide, solidMesh, splitMesh, type MeshFace } from './roundMesh';
import { turn, type View } from './view';

/** One thing the 3D picture draws; points are centred on the middle of the solid. */
export type Mark =
  | { kind: 'kept' | 'removed'; points: Vec3[]; normal: Vec3; light: number }
  /** The section, filled: the cut face of the kept piece. */
  | { kind: 'cut'; points: Vec3[] }
  /** The plane, a see-through square. */
  | { kind: 'pane'; points: Vec3[] };


/** The pane reaches this far past the solid's radius on each side. */
const PANE = 1.3;
/** Nearer than this to edge on, the plane counts as facing away. */
const EDGE_ON = 1e-12;

const heightOf = (solid: RoundSolid) => (solid.kind === 'sphere' ? 2 * solid.R : solid.h);

/** From the middle of the solid to its farthest point: the picture fits this, turned any way. */
export function sceneRadius(solid: RoundSolid): number {
  return solid.kind === 'sphere' ? solid.R : Math.hypot(solid.r, solid.h / 2);
}

/**
 * The solid cut in two by the plane, in drawing order: `kept` is the piece drawn solid, `removed`
 * the ghost. Both pieces are convex and lie on opposite
 * sides of the plane, so drawing the far piece, then the plane, then the near piece, each with only
 * the faces turned to the viewer, is exact without sorting faces.
 */
/** `hidden`: before a guess the solid is drawn whole, as the line where it splits would draw the cut. */
export function roundScenePicture(solid: RoundSolid, plane: RoundPlane, section: RoundSection, view: View, hidden = false): Mark[] {
  const middle: Vec3 = [0, heightOf(solid) / 2, 0];
  const centred = (p: Vec3) => sub(p, middle);
  const { normal, offset } = removedSide(plane);

  const faces = (list: MeshFace[], kind: 'kept' | 'removed'): Mark[] =>
    list
      .filter((face) => turn(face.normal, view)[2] > 0)
      .map((face) => ({ kind, points: face.points.map(centred), normal: face.normal, light: lightOn(face.normal, view) }));

  const outline = section.area > 0 ? section.outline.map((p) => centred(toSpace(plane, p))) : null;

  // The square of the plane, around the point of the plane nearest the solid's middle.
  const foot = sub(middle, scale(normal, dot(normal, middle) - offset));
  const along: Vec3 = plane.tilt >= 90 - 1e-9 ? [0, 1, 0] : [Math.cos((plane.tilt * Math.PI) / 180), Math.sin((plane.tilt * Math.PI) / 180), 0];
  const across: Vec3 = [0, 0, 1];
  const reach = PANE * sceneRadius(solid);
  const pane: Mark = {
    kind: 'pane',
    points: [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a = 0, b = 0]) => centred(add(add(foot, along, a * reach), across, b * reach))),
  };

  // The piece beyond the plane stays and the one on the viewer's side becomes a ghost, as when the
  // near piece of a real cut is lifted off: the cut face then always looks at the viewer. Edge on,
  // the piece below stays, so the picture does not flicker.
  if (hidden) return [...faces(solidMesh(solid), 'kept'), pane];
  const upperIsFar = turn(normal, view)[2] < -EDGE_ON;
  const { kept, removed } = splitMesh(solidMesh(solid), plane);
  const [far, near] = upperIsFar ? [removed, kept] : [kept, removed];
  // The cut lies in the plane, and only the see-through ghost is in front of it: drawn last, it stays clear.
  return [...faces(far, 'kept'), pane, ...faces(near, 'removed'), ...(outline ? [{ kind: 'cut' as const, points: outline }] : [])];
}
