import { describe, expect, it } from 'vitest';
import { LOOP, RANGES, STEPS, changeOf, stepAt } from './price-chart';

describe('price chart loop', () => {
  it('goes through the ranges and coins of the recording', () => {
    const seen = STEPS.map(({ coin, range }) => `${coin} ${RANGES[range]}`);
    expect(seen).toEqual([
      'btc 29', 'btc 89', 'btc 179', 'btc 365', 'btc 179', 'btc 89', 'btc 29', 'eth 29',
    ]);
  });

  it('finishes every transition before the next one and closes without a jump', () => {
    STEPS.forEach(({ at }, i) => {
      const next = STEPS[i + 1]?.at ?? LOOP + STEPS[0].at;
      expect(next - at).toBeGreaterThan(1000);
    });
    const [end, start] = [stepAt(LOOP - 1), stepAt(LOOP)];
    expect(start.to).toBe(end.to);
    expect(start.from).toBe(end.from);
    expect(start.elapsed - end.elapsed).toBe(1);
  });

  it('shows the same change as the app', () => {
    expect(RANGES.map((_, i) => changeOf('btc', i).toFixed(1))).toEqual([
      '8.4', '-14.9', '-27.1', '-45.6',
    ]);
    expect(changeOf('eth', 0).toFixed(1)).toBe('23.5');
  });
});
