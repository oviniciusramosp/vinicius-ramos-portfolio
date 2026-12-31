import { describe, expect, it } from 'vitest';
import { RANGES, changeOf, pickRange } from './scroll-chart';

describe('scroll chart', () => {
  it('always rests on one of the four ranges', () => {
    const picked = Array.from({ length: 101 }, (_, i) => pickRange(i / 100, 0));
    expect(new Set(picked)).toEqual(new Set([0, 1, 2, 3]));
    expect([pickRange(-1, 0), pickRange(0, 0), pickRange(1, 0), pickRange(2, 0)]).toEqual([
      0, 0, 3, 3,
    ]);
  });

  it('does not flicker when the scroll stops at the limit of two ranges', () => {
    expect(pickRange(0.25, 0)).toBe(1);
    expect(pickRange(0.249, 1)).toBe(1);
    expect(pickRange(0.2, 1)).toBe(0);
  });

  it('shows the same change as the app in each range', () => {
    expect(RANGES.map((_, i) => changeOf(i).toFixed(1))).toEqual(['8.4', '-14.9', '-27.1', '-45.6']);
  });
});
