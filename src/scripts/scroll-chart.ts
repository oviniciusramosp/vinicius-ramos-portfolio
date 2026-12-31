/**
 * Crypto Bros chart sheet: the page scroll picks the range (1M, 3M, 6M, 1Y) and the sheet
 * plays the app's transition from one to the next.
 *
 * DOM: [data-scroll-chart] (tall track) > [data-stage] (sticky) > SVG and range buttons.
 * Scrolling never drives the animation itself: once a range is picked its transition runs to
 * the end on its own clock, so the chart cannot rest between two ranges.
 * Reduced motion or a very short screen: nothing is pinned (CSS) and the buttons pick the range.
 *
 * Timing measured frame by frame in the app recording: the window widens in 500ms (ease-out
 * quad) and the pill moves on a spring that overshoots by 11%.
 */
import prices from '../data/btc-year.json';

/** Days in each range: 1M, 3M, 6M, 1Y */
export const RANGES = [29, 89, 179, 365];
const DURATION = 500;
const SPRING = { stiffness: 400, damping: 22.5 };
/** Share of a step that has to be crossed back before the previous range returns */
const SLACK = 0.06;

/* Geometry of the app sheet, in the 1320×942 of the recording */
const RIGHT = 1212;
const TOP = 287;
const BOTTOM = 720;
const DIGIT_X = 358;
const DIGIT_Y = 145;
const DIGIT_STEP = 44;
/** The app sets the percentage slightly tighter than the browser */
const TIGHTEN = 0.8;
const GREEN = '#23b85a';
const RED = '#d23b41';
const ACTIVE = '#e2521f';
const IDLE = '#49484f';

const SAMPLES = 6;
const SVG = 'http://www.w3.org/2000/svg';
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** Range picked by the scroll progress; `current` keeps it from flickering at a limit */
export function pickRange(progress: number, current: number): number {
  const at = clamp(progress) * RANGES.length;
  const next = Math.min(RANGES.length - 1, Math.floor(at));
  return next === current - 1 && at > current - SLACK ? current : next;
}

/** Change since the start of the range, in percent */
export function changeOf(range: number): number {
  return (prices[0] / prices[RANGES[range]] - 1) * 100;
}

/** The curve with rounded turns that never overshoot a price (monotone cubic) */
const curve = (() => {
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
})();

/** Line of the last `days`, scaled to the lowest and highest price on screen */
function chartPath(days: number) {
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

type Slot = {
  group: SVGGElement;
  reel: SVGGElement;
  /** Position in the reel, width and opacity: where the slot is, came from and goes to */
  now: number[];
  from: number[];
  to: number[];
};

function bind(host: HTMLElement): (() => void) | undefined {
  const find = <T extends Element>(name: string) => host.querySelector<T>(`[data-${name}]`);
  const stage = find<HTMLElement>('stage');
  const line = find<SVGPathElement>('line');
  const area = find<SVGPathElement>('area');
  const dot = find<SVGCircleElement>('dot');
  const pill = find<SVGRectElement>('pill');
  const change = find<SVGGElement>('change');
  const after = find<SVGGElement>('after');
  const labels = [...host.querySelectorAll<SVGTextElement>('[data-label]')];
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('[data-range]')];
  if (!stage || !line || !area || !dot || !pill || !change || !after) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const abort = new AbortController();
  const { signal } = abort;

  /* —— Percentage: one reel per character, as in the app —— */
  const text = (value: string, y = 0) => {
    const node = document.createElementNS(SVG, 'text');
    node.textContent = value;
    node.setAttribute('y', String(DIGIT_Y + y));
    return node;
  };
  const reelOf = (chars: string[]): Slot => {
    const group = document.createElementNS(SVG, 'g');
    const reel = document.createElementNS(SVG, 'g');
    chars.forEach((char, i) => reel.append(text(char, -i * DIGIT_STEP)));
    group.append(reel);
    return { group, reel, now: [0, 0, 0], from: [0, 0, 0], to: [0, 0, 0] };
  };
  const DIGITS = [...'0123456789'];
  const slots = [['+', '–'], DIGITS, DIGITS, ['.'], DIGITS, ['%']].map(reelOf);
  change.replaceChildren(...slots.map((slot) => slot.group));
  let widths: Record<string, number> = {};
  const measure = () => {
    const probe = text('');
    change.append(probe);
    widths = Object.fromEntries(
      ['+', '–', '.', '%', ...DIGITS].map((char) => {
        probe.textContent = char;
        return [char, probe.getComputedTextLength() - TIGHTEN];
      }),
    );
    probe.remove();
  };
  /** Reel position, width and opacity of every slot for a range */
  const slotsFor = (range: number) => {
    const value = changeOf(range);
    const [whole, tenth] = Math.abs(value).toFixed(1).split('.');
    const tens = whole.length > 1 ? whole[0] : '';
    const sign = value < 0 ? '–' : '+';
    return [
      [value < 0 ? 1 : 0, widths[sign], 1],
      [Number(tens || 0), tens ? widths[tens] : 0, tens ? 1 : 0],
      [Number(whole.at(-1)), widths[whole.at(-1)!], 1],
      [0, widths['.'], 1],
      [Number(tenth), widths[tenth], 1],
      [0, widths['%'], 1],
    ];
  };

  /* —— State —— */
  let range = -1;
  let days = RANGES[0];
  let fromDays = days;
  let started = 0;
  let pillNow = [0, 0];
  let pillFrom = [0, 0];
  let raf = 0;

  const pillFor = (i: number) => [Number(labels[i].dataset.x), Number(labels[i].dataset.width)];

  const render = (elapsed: number) => {
    const t = clamp(elapsed / DURATION);
    const eased = 1 - (1 - t) ** 2;
    days = fromDays + (RANGES[range] - fromDays) * eased;
    const { d, left, dot: y } = chartPath(days);
    line.setAttribute('d', d);
    area.setAttribute('d', `${d}L${left.toFixed(1)} 760L${RIGHT} 760Z`);
    dot.setAttribute('cy', y.toFixed(1));

    let x = DIGIT_X;
    slots.forEach((slot, i) => {
      slot.now = slot.to.map((to, k) => slot.from[k] + (to - slot.from[k]) * eased);
      const [position, width, opacity] = slot.now;
      slot.group.setAttribute('transform', `translate(${x.toFixed(2)} 0)`);
      slot.group.setAttribute('opacity', opacity.toFixed(3));
      /* The sign is swapped, not rolled */
      if (i === 0) {
        [...slot.reel.children].forEach((sign, k) => {
          sign.setAttribute('y', String(DIGIT_Y));
          sign.setAttribute('opacity', slot.to[0] === k ? String(eased) : '0');
        });
      } else {
        slot.reel.setAttribute('transform', `translate(0 ${(position * DIGIT_STEP).toFixed(2)})`);
      }
      x += width;
    });
    after.setAttribute('transform', `translate(${x.toFixed(2)} 0)`);

    /* Damped spring from the previous pill to the new one */
    const s = elapsed / 1000;
    const decay = SPRING.damping / 2;
    const speed = Math.sqrt(SPRING.stiffness - decay * decay);
    const rest =
      Math.exp(-decay * s) * (Math.cos(speed * s) + (decay / speed) * Math.sin(speed * s));
    const settled = elapsed > 900;
    pillNow = pillFor(range).map((to, k) => (settled ? to : to + (pillFrom[k] - to) * rest));
    pill.setAttribute('x', pillNow[0].toFixed(2));
    pill.setAttribute('width', pillNow[1].toFixed(2));
    return settled;
  };

  const tick = (now: number) => {
    raf = render(now - started) ? 0 : requestAnimationFrame(tick);
  };

  const select = (next: number, animate = true) => {
    if (next === range) return;
    range = next;
    fromDays = days;
    pillFrom = pillNow;
    const goals = slotsFor(range);
    slots.forEach((slot, i) => {
      slot.from = slot.now;
      slot.to = goals[i];
    });
    change.setAttribute('fill', changeOf(range) < 0 ? RED : GREEN);
    labels.forEach((label, i) => label.setAttribute('fill', i === range ? ACTIVE : IDLE));
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === range)));
    cancelAnimationFrame(raf);
    raf = 0;
    if (animate && !reduced.matches) {
      started = performance.now();
      raf = requestAnimationFrame(tick);
    } else render(Infinity);
  };

  const pinned = () => getComputedStyle(stage).position === 'sticky';
  const travel = () => Math.max(1, host.offsetHeight - stage.offsetHeight);
  const progress = () => clamp(-host.getBoundingClientRect().top / travel());
  const onScroll = () => {
    if (pinned()) select(pickRange(progress(), range));
  };

  measure();
  select(pinned() ? pickRange(progress(), 0) : 0, false);
  /* The widths change when the web font arrives */
  document.fonts?.ready.then(() => {
    if (signal.aborted) return;
    measure();
    const goals = slotsFor(range);
    slots.forEach((slot, i) => (slot.to = goals[i]));
    if (!raf) render(Infinity);
  });

  buttons.forEach((button, i) =>
    button.addEventListener(
      'click',
      () => {
        if (!pinned()) return select(i);
        /* The stage is pinned, so jumping to the middle of the range moves nothing on screen */
        const top = host.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: top + ((i + 0.5) / RANGES.length) * travel(),
          behavior: 'instant',
        });
      },
      { signal },
    ),
  );
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  window.addEventListener('resize', onScroll, { signal });

  return () => {
    abort.abort();
    cancelAnimationFrame(raf);
  };
}

let unbind: (() => void)[] = [];

export function bootScrollCharts() {
  unbind.forEach((off) => off());
  unbind = [...document.querySelectorAll<HTMLElement>('[data-scroll-chart]')].flatMap(
    (host) => bind(host) ?? [],
  );
}
