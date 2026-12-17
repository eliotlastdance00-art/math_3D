import { at } from '../domain/at';
import { cut, type EdgePoint, type Section } from '../domain/section';
import type { Solid } from '../domain/solids';
import { sideOptions } from './cutting';
import { snapDistance, startPoints, type Points } from './points';

const TRIES = 1500;
/** The shortest side, as a share of the solid's radius. */
const SHORTEST_SIDE = 0.2;
/** 4π·area / perimeter²: 1 for a circle, 0.6 for an equilateral triangle, near 0 for a splinter. */
const ROUNDEST_SPLINTER = 0.35;
/** Degrees the outline turns at a corner; with less, two sides look like one. */
const SLIGHTEST_TURN = 20;

/**
 * How easy the section is to see: 1 or more is good, and a section with a side
 * hidden in an edge of the solid gets 0.
 */
export function clarity(solid: Solid, { sides, area, faces, flat }: Section): number {
  if (faces.some((on) => on.length > 1)) return 0;
  const perimeter = sides.reduce((sum, side) => sum + side, 0);
  const roundness = (4 * Math.PI * area) / perimeter ** 2;
  return Math.min(
    Math.min(...sides) / (SHORTEST_SIDE * solid.radius),
    roundness / ROUNDEST_SPLINTER,
    slightestTurn(flat) / SLIGHTEST_TURN,
  );
}

function slightestTurn(corners: Section['flat']): number {
  const turns = corners.map((p, i) => {
    const q = at(corners, (i + 1) % corners.length);
    const r = at(corners, (i + 2) % corners.length);
    const [ax, ay, bx, by] = [q.x - p.x, q.y - p.y, r.x - q.x, r.y - q.y];
    return Math.atan2(ax * by - ay * bx, ax * bx + ay * by);
  });
  return (Math.min(...turns) * 180) / Math.PI;
}

/**
 * Three random points whose section is easy to see. Every possible number of
 * sides is equally likely. A solid of extreme shape may have no clear section
 * with that many sides: then the clearest one that was found will do.
 */
export function newTask(solid: Solid, random: () => number): Points {
  const pick = (count: number) => Math.min(count - 1, Math.floor(random() * count));
  const options = sideOptions(solid.spec.kind);
  const wanted = at(options, pick(options.length));
  const point = (): EdgePoint => {
    const edge = pick(solid.edges.length);
    const { length } = at(solid.edges, edge);
    return { edge, distance: snapDistance(length, random() * length) };
  };

  let best = { points: startPoints(solid), clarity: -1 };
  for (let i = 0; i < TRIES; i++) {
    const points: Points = [point(), point(), point()];
    const result = cut(solid, points);
    if (!result.ok) continue;
    const clear = clarity(solid, result.section);
    if (clear >= 1 && result.section.sides.length === wanted) return points;
    if (clear > best.clarity) best = { points, clarity: clear };
  }
  return best.points;
}
