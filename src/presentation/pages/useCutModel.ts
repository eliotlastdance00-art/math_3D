import { useMemo, useRef, useState } from 'react';
import { cutPieces } from '../../application/cutting';
import { carryPoints, startPoints, type Points } from '../../application/points';
import { DEFAULT_SPECS } from '../../application/solids';
import { newTask } from '../../application/task';
import { buildSolid, type Solid, type SolidKind, type SolidSpec } from '../../domain/solids';
import type { Vec3 } from '../../domain/vector';
import type { Outcome } from '../organisms/CutPanel';
import { startView, viewOfCut, type View } from '../scene/view';
import { useTween } from './useTween';

const CUT_MS = 1100;
const MOVE_MS = 500;
/** Shares of the cut: the solid turns first, and the pieces part before it stops. */
const TURNED_BY = 0.6;
const PARTING_FROM = 0.35;

interface Cutting {
  guess: number;
  /** A point or a size changed after the guess, so right or wrong no longer applies. */
  moved: boolean;
  facing: Vec3;
  apart: boolean;
}

/** Everything that changes together is one piece of state. */
interface Model {
  solid: Solid;
  points: Points;
  view: View;
  cutting: Cutting | null;
  /** How far the pieces are apart, from 0 to 1. */
  gap: number;
}

const uncut = (solid: Solid, points: Points): Model => ({
  solid,
  points,
  view: startView(solid.spec.kind),
  cutting: null,
  gap: 0,
});

function fresh(kind: SolidKind): Model {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  return uncut(solid, startPoints(solid));
}

const ease = (t: number) => t * t * (3 - 2 * t);
const between = (from: number, to: number, t: number) => from + (to - from) * t;

const isSame = (a: Points, b: Points) =>
  a.every((p, i) => p.edge === b[i]?.edge && p.distance === b[i]?.distance);

function withPoints(old: Model, points: Points): Model {
  // While a point is held still, the pointer keeps sending the same place.
  if (isSame(old.points, points)) return old;
  return recut({ ...old, points });
}

function withSpec(old: Model, spec: SolidSpec): Model {
  const solid = buildSolid(spec);
  return recut({ ...old, solid, points: carryPoints(old.solid, solid, old.points) });
}

/** After a change the plane lies elsewhere, so the old guess is no longer judged. */
function recut(model: Model): Model {
  const { solid, points, cutting } = model;
  if (!cutting) return model;
  const { facing } = cutPieces(solid, points, cutting.facing);
  return { ...model, cutting: { ...cutting, facing, moved: true } };
}

export function useCutModel() {
  const [model, setModel] = useState(() => fresh('cube'));
  const { play, stop } = useTween();
  const isTurnedByHand = useRef(false);
  const { solid, points, view, cutting, gap } = model;

  const facing = cutting?.facing;
  const pieces = useMemo(
    () => (facing ? cutPieces(solid, points, facing) : null),
    [solid, points, facing],
  );
  const result: Outcome | null = pieces && cutting && { ...cutting, ...pieces };

  const start = (kind: SolidKind) => {
    stop();
    setModel(fresh(kind));
  };

  const guess = (sides: number) => {
    const target = viewOfCut(cutPieces(solid, points).section.normal, view);
    isTurnedByHand.current = false;
    setModel((old) => ({
      ...old,
      cutting: { guess: sides, moved: false, facing: target.facing, apart: true },
    }));
    play(CUT_MS, (t) => {
      const turned = ease(Math.min(1, t / TURNED_BY));
      const parted = ease(Math.max(0, (t - PARTING_FROM) / (1 - PARTING_FROM)));
      const isFree = isTurnedByHand.current;
      setModel((old) => ({
        ...old,
        gap: parted,
        view: isFree
          ? old.view
          : {
              yaw: between(view.yaw, target.view.yaw, turned),
              pitch: between(view.pitch, target.view.pitch, turned),
            },
      }));
    });
  };

  const setApart = (apart: boolean) => {
    setModel((old) => ({ ...old, cutting: old.cutting && { ...old.cutting, apart } }));
    play(MOVE_MS, (t) => {
      setModel((old) => ({ ...old, gap: between(gap, apart ? 1 : 0, ease(t)) }));
    });
  };

  const nextTask = () => {
    stop();
    setModel(uncut(solid, newTask(solid, Math.random)));
  };

  return {
    solid,
    points,
    view,
    gap,
    result,
    start,
    guess,
    setApart,
    nextTask,
    resize: (spec: SolidSpec) => setModel((old) => withSpec(old, spec)),
    movePoints: (next: Points) => setModel((old) => withPoints(old, next)),
    turnTo: (next: View) => {
      isTurnedByHand.current = true;
      setModel((old) => ({ ...old, view: next }));
    },
  };
}
