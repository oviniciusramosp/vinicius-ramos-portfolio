/**
 * Crypto Bros chart sheet, playing the app recording (`craft-charts.mp4`) in a loop: ETH, then
 * BTC through 1M, 3M, 6M and 1Y and back, then ETH again.
 *
 * DOM: [data-price-chart] > SVG, [data-range] buttons and [data-toggle] (pause/play).
 * In the loop, the sheet is a function of the time, so pausing only stops the clock. A range
 * button takes over from whatever is on screen; a few seconds later the loop goes on from the
 * range that was picked.
 * It plays while in view. With reduced motion it waits for the play button.
 *
 * Moments and easings were measured frame by frame in the recording.
 */
import btc from '../data/btc-year.json';

/** Days in each range: 1M, 3M, 6M, 1Y */
export const RANGES = [29, 89, 179, 365];
/** Last month of ETH, traced from the recording like the BTC year. Today first. */
const eth = [
  1942, 1875.1, 1862.1, 1877.2, 1933.5, 1928.8, 1902.7, 1871.5, 1862.8, 1841.5, 1862.9, 1917.2,
  1890.9, 1774.8, 1805.7, 1789.1, 1795.8, 1745.3, 1742.9, 1771.2, 1798.9, 1784.8, 1780.3, 1757.7,
  1699.7, 1609.9, 1570.8, 1610.5, 1571.1, 1572.5,
];

type CoinName = 'eth' | 'btc';
/** One moment of the loop: from `at` (ms) on, the sheet goes to this coin and range */
type Step = { at: number; coin: CoinName; range: number };

export const LOOP = 13333;
export const STEPS: Step[] = [
  { at: 833, coin: 'btc', range: 0 },
  { at: 2650, coin: 'btc', range: 1 },
  { at: 3983, coin: 'btc', range: 2 },
  { at: 5200, coin: 'btc', range: 3 },
  { at: 7567, coin: 'btc', range: 2 },
  { at: 8933, coin: 'btc', range: 1 },
  { at: 10267, coin: 'btc', range: 0 },
  { at: 11933, coin: 'eth', range: 0 },
];

/** Step on screen at a time of the loop, the one before it, and the time since it began */
export function stepAt(time: number) {
  const t = ((time % LOOP) + LOOP) % LOOP;
  let i = STEPS.length - 1;
  while (i >= 0 && STEPS[i].at > t) i--;
  const last = STEPS.length - 1;
  /* The loop opens on what its last step left on screen */
  return i < 0
    ? { from: STEPS[last - 1], to: STEPS[last], elapsed: t + LOOP - STEPS[last].at }
    : { from: STEPS[i === 0 ? last : i - 1], to: STEPS[i], elapsed: t - STEPS[i].at };
}

/** Time in the loop when it leaves the coin and range on screen, going up when it can */
export function leaveAt(coin: CoinName, range: number): number {
  const i = STEPS.findIndex((step) => step.coin === coin && step.range === range);
  return STEPS[(i + 1) % STEPS.length].at;
}

/** How long a picked range stays before the loop goes on */
export const HOLD = 4000;
/** Every transition is over by then */
const SETTLED = 1200;
/** A change of range: the window widens or narrows, and the digits roll */
const ZOOM = 500;
/** A change of coin: the old one fades out, then the new one fades in and draws its line */
const FADE_OUT = 220;
const ENTER = 300;
const FADE_IN = 140;
const DRAW = 700;
/** The pill moves on a spring that overshoots by 11% */
const SPRING = { stiffness: 400, damping: 22.5 };

/* Geometry of the app sheet, in the 1320×942 of the recording */
const RIGHT = 1212;
const TOP = 287;
const BOTTOM = 720;
const DIGIT_Y = 145;
const DIGIT_STEP = 44;
/** The app sets the percentage slightly tighter than the browser */
const TIGHTEN = 0.4;
/** From the end of the range percentage to the start of the 24h one */
const DAY_GAP = 36.5;
const GREEN = '#23b85a';
const RED = '#d23b41';
const IDLE = '#49484f';

const SAMPLES = 6;
const SVG = 'http://www.w3.org/2000/svg';
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 2;

/** The curve with rounded turns that never overshoot a price (monotone cubic) */
function smooth(prices: number[]) {
  const slope = prices.slice(1).map((p, i) => p - prices[i]);
  const tangent = prices.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === prices.length - 1) return slope[i - 1];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  const out: number[] = [];
  slope.forEach((_, i) => {
    for (let s = 0; s < SAMPLES; s++) {
      const t = s / SAMPLES;
      const [t2, t3] = [t * t, t * t * t];
      out.push(
        prices[i] * (2 * t3 - 3 * t2 + 1) +
          tangent[i] * (t3 - 2 * t2 + t) +
          prices[i + 1] * (3 * t2 - 2 * t3) +
          tangent[i + 1] * (t3 - t2),
      );
    }
  });
  out.push(prices[prices.length - 1]);
  return out;
}

/** `x`: where the percentage starts, after the price */
const COINS = {
  btc: { prices: btc, curve: smooth(btc), day: 0.5, x: 358, color: '#e2521f', pill: '#f4d9d2' },
  eth: { prices: eth, curve: smooth(eth), day: 1.5, x: 332, color: '#6a45cf', pill: '#e2dbeb' },
};

/** Change since the start of the range, in percent */
export function changeOf(coin: CoinName, range: number): number {
  const { prices } = COINS[coin];
  return (prices[0] / prices[RANGES[range]] - 1) * 100;
}

/** Line of the last `days`, scaled to the lowest and highest price on screen */
function chartPath(curve: number[], days: number) {
  const end = days * SAMPLES;
  const last = Math.min(curve.length - 1, Math.floor(end));
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i <= last; i++) {
    min = Math.min(min, curve[i]);
    max = Math.max(max, curve[i]);
  }
  const y = (p: number) => BOTTOM - ((p - min) / (max - min)) * (BOTTOM - TOP);
  let d = '';
  let left = RIGHT;
  /* One sample past the edge, so that the line leaves the sheet instead of ending in it */
  for (let i = 0; i <= Math.min(curve.length - 1, last + 1); i++) {
    left = RIGHT - (i / end) * RIGHT;
    d += `${i ? 'L' : 'M'}${left.toFixed(1)} ${y(curve[i]).toFixed(1)}`;
  }
  return { d, left, dot: y(curve[0]) };
}

/** Percentage whose digits roll, one reel per character */
function createReels(host: SVGGElement) {
  const DIGITS = [...'0123456789'];
  const text = (value: string, y = 0) => {
    const node = document.createElementNS(SVG, 'text');
    node.textContent = value;
    node.setAttribute('y', String(DIGIT_Y + y));
    return node;
  };
  const slots = [['+', '–'], DIGITS, DIGITS, ['.'], DIGITS, ['%']].map((chars, i) => {
    const group = document.createElementNS(SVG, 'g');
    const reel = document.createElementNS(SVG, 'g');
    /* The sign is swapped, not rolled */
    chars.forEach((char, k) => reel.append(text(char, i === 0 ? 0 : -k * DIGIT_STEP)));
    group.append(reel);
    return { group, reel };
  });
  host.replaceChildren(...slots.map((slot) => slot.group));

  let widths: Record<string, number> = {};
  /** Reel position, width and opacity of every slot */
  const slotsFor = (value: number) => {
    const [whole, tenth] = Math.abs(value).toFixed(1).split('.');
    const tens = whole.length > 1 ? whole[0] : '';
    const ones = whole[whole.length - 1];
    return [
      [value < 0 ? 1 : 0, widths[value < 0 ? '–' : '+'], 1],
      [Number(tens || 0), tens ? widths[tens] : 0, tens ? 1 : 0],
      [Number(ones), widths[ones], 1],
      [0, widths['.'], 1],
      [Number(tenth), widths[tenth], 1],
      [0, widths['%'], 1],
    ];
  };

  return {
    /** Again when the web font arrives */
    measure() {
      const probe = text('');
      host.append(probe);
      widths = Object.fromEntries(
        ['+', '–', '.', '%', ...DIGITS].map((char) => {
          probe.textContent = char;
          return [char, probe.getComputedTextLength() - TIGHTEN];
        }),
      );
      probe.remove();
    },
    slotsFor,
    /** Draws the roll from some slots to a value; returns the slots now and where they end */
    render(a: number[][], to: number, t: number, start: number) {
      const b = slotsFor(to);
      const now = b.map((slot, i) => slot.map((end, k) => lerp(a[i][k], end, t)));
      let x = start;
      slots.forEach(({ group, reel }, i) => {
        const [position, width, opacity] = now[i];
        group.setAttribute('transform', `translate(${x.toFixed(2)} 0)`);
        group.setAttribute('opacity', opacity.toFixed(3));
        if (i === 0) {
          [...reel.children].forEach((sign, k) =>
            sign.setAttribute('opacity', b[0][0] !== k ? '0' : (1 - Math.abs(now[0][0] - k)).toFixed(3)),
          );
        } else {
          reel.setAttribute('transform', `translate(0 ${(position * DIGIT_STEP).toFixed(2)})`);
        }
        x += width;
      });
      host.setAttribute('fill', to < 0 ? RED : GREEN);
      return { now, end: x };
    },
  };
}

/** What is on screen at some moment, which is where the next transition starts */
type View = {
  coin: CoinName;
  days: number;
  pill: number[];
  change: number[][];
  day: number[][];
  /** Opacity, and share of the line already drawn: 1 outside a change of coin */
  fade: number;
  drawn: number;
};

function bind(host: HTMLElement): (() => void) | undefined {
  const find = <T extends Element>(name: string) => host.querySelector<T>(`[data-${name}]`);
  const header = find<SVGGElement>('header');
  const plot = find<SVGGElement>('plot');
  const line = find<SVGPathElement>('line');
  const area = find<SVGPathElement>('area');
  const grid = find<SVGCircleElement>('grid');
  const dot = find<SVGCircleElement>('dot');
  const pill = find<SVGRectElement>('pill');
  const change = find<SVGGElement>('change');
  const day = find<SVGGElement>('day');
  const bullet = find<SVGCircleElement>('bullet');
  const suffix = find<SVGTextElement>('suffix');
  const toggle = find<HTMLButtonElement>('toggle');
  const names = [...host.querySelectorAll<SVGGElement>('[data-coin]')];
  const labels = [...host.querySelectorAll<SVGTextElement>('[data-label]')];
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('[data-range]')];
  if (!header || !plot || !line || !area || !grid || !dot || !pill) return;
  if (!change || !day || !bullet || !suffix || !toggle) return;

  const changeReels = createReels(change);
  const dayReels = createReels(day);
  const pillFor = (i: number) => [Number(labels[i].dataset.x), Number(labels[i].dataset.width)];

  /** A coin and range at rest */
  const viewOf = ({ coin, range }: Pick<Step, 'coin' | 'range'>): View => ({
    coin,
    days: RANGES[range],
    pill: pillFor(range),
    change: changeReels.slotsFor(changeOf(coin, range)),
    day: dayReels.slotsFor(COINS[coin].day),
    fade: 1,
    drawn: 1,
  });

  /** Draws the transition between a view and a coin and range, `elapsed` ms after it began */
  const render = (from: View, to: Pick<Step, 'coin' | 'range'>, elapsed: number): View => {
    const swap = from.coin !== to.coin;
    const leaving = swap && elapsed < ENTER;
    const shown = leaving ? from.coin : to.coin;
    const coin = COINS[shown];
    /* Time since the new coin came in; a change of range has no fade before it */
    const since = swap ? elapsed - ENTER : elapsed;
    const eased = easeOut(since / ZOOM);

    const fade = leaving
      ? from.fade * clamp(1 - elapsed / FADE_OUT)
      : lerp(swap ? 0 : from.fade, 1, clamp(since / FADE_IN));
    header.setAttribute('opacity', fade.toFixed(3));
    plot.setAttribute('opacity', fade.toFixed(3));
    names.forEach((name) =>
      name.setAttribute('display', name.dataset.coin === shown ? 'inline' : 'none'),
    );

    const days = leaving
      ? from.days
      : swap
        ? RANGES[to.range]
        : lerp(from.days, RANGES[to.range], eased);
    const { d, left, dot: y } = chartPath(coin.curve, days);
    line.setAttribute('d', d);
    line.setAttribute('stroke', coin.color);
    area.setAttribute('d', `${d}L${left.toFixed(1)} 760L${RIGHT} 760Z`);
    grid.setAttribute('fill', coin.color);
    dot.setAttribute('cy', y.toFixed(1));
    dot.setAttribute('stroke', coin.color);
    /* The path runs from today back, so the part still to draw is its beginning */
    const drawn = leaving ? from.drawn : lerp(swap ? 0 : from.drawn, 1, easeOut(since / DRAW));
    line.setAttribute('stroke-dasharray', drawn < 1 ? '1 1' : 'none');
    line.setAttribute('stroke-dashoffset', drawn < 1 ? (drawn - 1).toFixed(4) : '0');
    dot.setAttribute('opacity', drawn < 1 ? '0' : '1');

    const roll = leaving ? 0 : eased;
    const change = changeReels.render(from.change, changeOf(to.coin, to.range), roll, coin.x);
    bullet.setAttribute('cx', (change.end + 19).toFixed(2));
    const day = dayReels.render(from.day, COINS[to.coin].day, roll, change.end + DAY_GAP);
    suffix.setAttribute('x', (day.end + 16).toFixed(2));

    /* Damped spring from the previous pill to the new one */
    const s = elapsed / 1000;
    const decay = SPRING.damping / 2;
    const speed = Math.sqrt(SPRING.stiffness - decay * decay);
    const rest =
      Math.exp(-decay * s) * (Math.cos(speed * s) + (decay / speed) * Math.sin(speed * s));
    const pillNow = pillFor(to.range).map((end, k) => lerp(end, from.pill[k], rest));
    pill.setAttribute('x', pillNow[0].toFixed(2));
    pill.setAttribute('width', pillNow[1].toFixed(2));
    pill.setAttribute('fill', coin.pill);
    labels.forEach((label, i) => label.setAttribute('fill', i === to.range ? coin.color : IDLE));
    return { coin: shown, days, pill: pillNow, change: change.now, day: day.now, fade, drawn };
  };

  /* —— Clock —— */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = !reduced;
  let visible = false;
  let time = 0;
  let before = 0;
  let raf = 0;
  /** What is on screen now */
  let view: View;
  /** Range picked by the visitor, while the loop waits */
  let picked: { from: View; coin: CoinName; range: number; elapsed: number } | undefined;

  const draw = () => {
    if (picked) view = render(picked.from, picked, picked.elapsed);
    else {
      const { from, to, elapsed } = stepAt(time);
      view = render(viewOf(from), to, elapsed);
    }
  };
  const release = () => {
    if (!picked) return;
    time = leaveAt(picked.coin, picked.range);
    picked = undefined;
    buttons.forEach((button) => button.setAttribute('aria-pressed', 'false'));
  };
  /** The loop, or the transition to a picked range, which also runs while paused */
  const running = () => visible && (playing || (picked && picked.elapsed < SETTLED));
  const tick = (now: number) => {
    /* A late frame (background tab) does not skip part of the loop */
    const dt = before ? Math.min(100, now - before) : 0;
    before = now;
    if (picked) {
      picked.elapsed += dt;
      if (playing && picked.elapsed >= HOLD) release();
    } else time = (time + dt) % LOOP;
    draw();
    raf = running() ? requestAnimationFrame(tick) : 0;
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    before = 0;
    raf = running() ? requestAnimationFrame(tick) : 0;
    toggle.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    toggle.querySelector('ion-icon')?.setAttribute('name', playing ? 'pause' : 'play');
  };
  const pick = (range: number) => {
    /* ETH only has the month that the recording shows, so the longer ranges are BTC */
    const coin = range > 0 ? 'btc' : (picked ?? stepAt(time).to).coin;
    /* The range already picked only gets more time */
    if (picked?.range === range && picked.coin === coin) {
      picked.elapsed = Math.min(picked.elapsed, SETTLED);
    } else picked = { from: view, coin, range, elapsed: reduced ? SETTLED : 0 };
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === range)));
    draw();
    sync();
  };

  const measure = () => {
    changeReels.measure();
    dayReels.measure();
    draw();
  };
  const abort = new AbortController();
  toggle.addEventListener(
    'click',
    () => {
      playing = !playing;
      /* Play does not wait for the rest of the pick */
      if (playing) release();
      sync();
    },
    { signal: abort.signal },
  );
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => pick(i), { signal: abort.signal }),
  );
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  measure();
  sync();
  observer.observe(host);
  document.fonts?.ready.then(() => {
    if (!abort.signal.aborted) measure();
  });

  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
  };
}

const bound = new Map<HTMLElement, () => void>();

/** Safe to call again: a chart already playing keeps its place in the loop */
export function bootPriceCharts() {
  bound.forEach((unbind, host) => {
    if (host.isConnected) return;
    unbind();
    bound.delete(host);
  });
  document.querySelectorAll<HTMLElement>('[data-price-chart]').forEach((host) => {
    const unbind = bound.has(host) ? undefined : bind(host);
    if (unbind) bound.set(host, unbind);
  });
}
