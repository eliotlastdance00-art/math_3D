import type { Messages } from '../../i18n/messages';

/** What det A does to the cube, in words: shared by the task's explanation and free mode. */
export function effectSentence(t: Messages['matrix'], exact: (value: number) => string, det: number): string {
  if (det === 0) return t.explain.volumeFlat;
  const volume = Math.abs(det) === 1 ? t.explain.volumeSame(exact(det)) : t.explain.volume(exact(det), exact(Math.abs(det)));
  return det < 0 ? `${volume} ${t.explain.mirrorNote}` : volume;
}
