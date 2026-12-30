import { describe, expect, it } from 'vitest';
import {
  POS_DAMP,
  POS_STIFF,
  SIZE_DAMP,
  SIZE_STIFF,
  springStep,
} from './cursor';

/** Run a spring from 0 to 1000 for one second at a fixed frame time. */
function settle(stiff: number, damp: number, dt: number) {
  let value = 0;
  let velocity = 0;
  let peak = 0;
  for (let t = 0; t < 1; t += dt) {
    ({ value, velocity } = springStep(value, 1000, velocity, stiff, damp, dt));
    peak = Math.max(peak, Math.abs(value));
  }
  return { value, peak };
}

describe('cursor springs', () => {
  // 0.032 is the longest frame tick() lets through (Safari Low Power Mode ≈ 30fps).
  for (const [label, dt] of [
    ['120fps', 1 / 120],
    ['60fps', 1 / 60],
    ['45fps', 1 / 45],
    ['30fps', 0.032],
  ] as const) {
    it(`settles on the pointer without overshooting at ${label}`, () => {
      for (const [stiff, damp] of [
        [POS_STIFF, POS_DAMP],
        [SIZE_STIFF, SIZE_DAMP],
      ]) {
        const { value, peak } = settle(stiff, damp, dt);
        expect(value).toBeCloseTo(1000, 0);
        expect(peak).toBeLessThan(1010);
      }
    });
  }
});
