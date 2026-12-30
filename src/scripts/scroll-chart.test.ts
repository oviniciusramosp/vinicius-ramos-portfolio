import { describe, expect, it } from 'vitest';
import { RANGES, changeAt, daysAt, rangeAt } from './scroll-chart';

describe('scroll chart', () => {
  it('goes from 1 month to 1 year and never back while scrolling down', () => {
    const steps = Array.from({ length: 201 }, (_, i) => daysAt(rangeAt(i / 200)));
    expect(steps[0]).toBe(RANGES[0]);
    expect(steps.at(-1)).toBeCloseTo(RANGES[3]);
    steps.slice(1).forEach((days, i) => expect(days).toBeGreaterThanOrEqual(steps[i]));
  });

  it('shows the same change as the app in each range', () => {
    expect(RANGES.map(changeAt)).toEqual(['+8.4%', '−14.9%', '−27.1%', '−45.6%']);
  });
});
