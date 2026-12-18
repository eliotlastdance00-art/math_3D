import { describe, expect, it } from 'vitest';
import { canPin, ROOM_BELOW } from './usePinnedStage';

describe('canPin', () => {
  it('pins when the field being typed still fits below', () => {
    expect(canPin(365, 844)).toBe(true);
    expect(canPin(365, 365 + ROOM_BELOW)).toBe(true);
  });
  it('does not pin when the picture would cover the field', () => {
    expect(canPin(365, 365 + ROOM_BELOW - 1)).toBe(false);
    // A 640 × 400 screen: a 1280 px wide page zoomed to 200 %.
    expect(canPin(365, 400)).toBe(false);
    // A small phone with its keyboard open.
    expect(canPin(365, 300)).toBe(false);
  });
});
