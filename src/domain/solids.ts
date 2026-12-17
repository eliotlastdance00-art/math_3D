import { at } from './at';
import { cross, dot, length, mean, sub, unit, type Vec3 } from './vector';

/** Sizes in centimetres. `a` is the base side (or edge), `b` the depth, `c` and `h` the height. */
export type SolidSpec =
  | { kind: 'cube'; a: number }
  | { kind: 'cuboid'; a: number; b: number; c: number }
  | { kind: 'prism'; a: number; h: number }
  | { kind: 'pyramid'; a: number; h: number }
  | { kind: 'tetrahedron'; a: number };

export type SolidKind = SolidSpec['kind'];

export interface Edge {
  /** Vertex indices, `a < b`. */
  a: number;
  b: number;
  length: number;
  /** The two faces that meet at this edge. */
  faces: readonly number[];
}

export interface Solid {
  spec: SolidSpec;
  vertices: readonly Vec3[];
  /** Vertex indices around each face, anticlockwise seen from outside. */
  faces: readonly (readonly number[])[];
  faceNormals: readonly Vec3[];
  edges: readonly Edge[];
  /** Textbook names of the vertices, in the order of `vertices`. */
  labels: readonly string[];
  /** Distance from the centre to the farthest vertex; the scale for tolerances. */
  radius: number;
  volume: number;
}

interface Shape {
  vertices: Vec3[];
  faces: number[][];
  labels: string[];
  volume: number;
}

/** Equilateral triangle with side `a` at height `y`, centred on the vertical axis. */
function triangle(a: number, y: number): Vec3[] {
  const r = a / Math.sqrt(3);
  return [
    [-a / 2, y, -r / 2],
    [a / 2, y, -r / 2],
    [0, y, r],
  ];
}

/** Rectangle `a × b` at height `y`, centred on the vertical axis. */
function rectangle(a: number, b: number, y: number): Vec3[] {
  return [
    [-a / 2, y, -b / 2],
    [a / 2, y, -b / 2],
    [a / 2, y, b / 2],
    [-a / 2, y, b / 2],
  ];
}

const TRIANGLE_AREA = Math.sqrt(3) / 4;

const SHAPES: { [K in SolidKind]: (spec: Extract<SolidSpec, { kind: K }>) => Shape } = {
  cube: ({ a }) => box(a, a, a),
  cuboid: ({ a, b, c }) => box(a, b, c),
  prism: ({ a, h }) => ({
    vertices: [...triangle(a, -h / 2), ...triangle(a, h / 2)],
    faces: [
      [0, 1, 2],
      [3, 4, 5],
      [0, 1, 4, 3],
      [1, 2, 5, 4],
      [2, 0, 3, 5],
    ],
    labels: ['A', 'B', 'C', 'A₁', 'B₁', 'C₁'],
    volume: TRIANGLE_AREA * a * a * h,
  }),
  pyramid: ({ a, h }) => ({
    vertices: [...rectangle(a, a, -h / 2), [0, h / 2, 0]],
    faces: [
      [0, 1, 2, 3],
      [0, 1, 4],
      [1, 2, 4],
      [2, 3, 4],
      [3, 0, 4],
    ],
    labels: ['A', 'B', 'C', 'D', 'S'],
    volume: (a * a * h) / 3,
  }),
  tetrahedron: ({ a }) => {
    const h = a * Math.sqrt(2 / 3);
    return {
      vertices: [...triangle(a, -h / 2), [0, h / 2, 0]],
      faces: [
        [0, 1, 2],
        [0, 1, 3],
        [1, 2, 3],
        [2, 0, 3],
      ],
      labels: ['A', 'B', 'C', 'S'],
      volume: (a ** 3 * Math.SQRT2) / 12,
    };
  },
};

function box(a: number, b: number, c: number): Shape {
  return {
    vertices: [...rectangle(a, b, -c / 2), ...rectangle(a, b, c / 2)],
    faces: [
      [0, 1, 2, 3],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ],
    labels: ['A', 'B', 'C', 'D', 'A₁', 'B₁', 'C₁', 'D₁'],
    volume: a * b * c,
  };
}

function shapeOf(spec: SolidSpec): Shape {
  // Each builder receives exactly the spec of its own kind.
  return (SHAPES[spec.kind] as (spec: SolidSpec) => Shape)(spec);
}

function faceNormal(vertices: readonly Vec3[], face: readonly number[]): Vec3 {
  const [p0, p1, p2] = [at(vertices, at(face, 0)), at(vertices, at(face, 1)), at(vertices, at(face, 2))];
  return unit(cross(sub(p1, p0), sub(p2, p0)));
}

function edgesOf(vertices: readonly Vec3[], faces: readonly (readonly number[])[]): Edge[] {
  const found = new Map<string, { a: number; b: number; faces: number[] }>();
  faces.forEach((face, f) =>
    face.forEach((from, i) => {
      const to = at(face, (i + 1) % face.length);
      const [a, b] = from < to ? [from, to] : [to, from];
      const key = `${a}-${b}`;
      const edge = found.get(key) ?? { a, b, faces: [] };
      edge.faces.push(f);
      found.set(key, edge);
    }),
  );
  return [...found.values()].map((edge) => ({
    ...edge,
    length: length(sub(at(vertices, edge.b), at(vertices, edge.a))),
  }));
}

export function buildSolid(spec: SolidSpec): Solid {
  for (const [name, size] of Object.entries(spec)) {
    if (name !== 'kind' && !(Number.isFinite(size) && (size as number) > 0)) {
      throw new RangeError(`${spec.kind}: size ${name} must be a positive number, got ${size}`);
    }
  }
  const shape = shapeOf(spec);
  const centre = mean(shape.vertices);
  const vertices = shape.vertices.map((v) => sub(v, centre));

  // Faces are written down in any order around the solid; turn each one to face outward.
  const faces = shape.faces.map((face) => {
    const outward = dot(faceNormal(vertices, face), mean(face.map((v) => at(vertices, v)))) > 0;
    return outward ? face : [...face].reverse();
  });

  return {
    spec,
    vertices,
    faces,
    faceNormals: faces.map((face) => faceNormal(vertices, face)),
    edges: edgesOf(vertices, faces),
    labels: shape.labels,
    radius: Math.max(...vertices.map(length)),
    volume: shape.volume,
  };
}
