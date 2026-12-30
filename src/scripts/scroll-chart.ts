/**
 * Crypto Bros price chart that zooms out from 1 month to 1 year with the page scroll.
 *
 * DOM: [data-scroll-chart] (tall track) > sticky stage > canvas, range labels and buttons.
 * The whole year is one curve and scrolling only widens the window, as in the app: the
 * price path never jumps to another chart. Nothing holds the scroll itself.
 * Reduced motion: no tall track (CSS) and the buttons switch the range directly.
 */
import prices from '../data/btc-year.json';

/** Days in each range: 1M, 3M, 6M, 1Y */
export const RANGES = [29, 89, 179, 365];
/** Scroll progress where each range starts and stops standing still */
const HOLDS = [
  [0, 0.05],
  [0.3, 0.38],
  [0.61, 0.69],
  [0.94, 1],
];
const SAMPLES = 8;
const LINE = '#f0531f';

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

/** Position between ranges: 0 = 1M, 1 = 3M, 1.5 = halfway from 3M to 6M */
export function rangeAt(progress: number): number {
  for (let i = 0; i < HOLDS.length; i++) {
    if (progress <= HOLDS[i][1]) {
      if (i === 0 || progress >= HOLDS[i][0]) return i;
      const from = HOLDS[i - 1][1];
      const t = (progress - from) / (HOLDS[i][0] - from);
      return i - 1 + t * t * (3 - 2 * t);
    }
  }
  return HOLDS.length - 1;
}

/** Days on screen. Geometric, so that every step zooms at the same pace. */
export function daysAt(range: number): number {
  const i = Math.min(RANGES.length - 2, Math.floor(range));
  return RANGES[i] * (RANGES[i + 1] / RANGES[i]) ** (range - i);
}

/** Price `days` ago */
export function priceAt(days: number): number {
  const i = Math.min(prices.length - 2, Math.floor(days));
  return prices[i] + (prices[i + 1] - prices[i]) * (days - i);
}

/** Change since the start of the window, as the app shows it: +8.4% */
export function changeAt(days: number): string {
  const change = (prices[0] / priceAt(days) - 1) * 100;
  return `${change < 0 ? '−' : '+'}${Math.abs(change).toFixed(1)}%`;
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
  for (let i = 0; i < slope.length; i++) {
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
  }
  out.push(prices[prices.length - 1]);
  return out;
})();

/** Lowest and highest price of the window, softened so the scale does not jerk at a cliff */
const limits = (() => {
  const low: number[] = [];
  const high: number[] = [];
  curve.forEach((p, i) => {
    low.push(Math.min(p, low[i - 1] ?? p));
    high.push(Math.max(p, high[i - 1] ?? p));
  });
  return (days: number) => {
    let [min, max, n] = [0, 0, 0];
    for (let k = -6; k <= 6; k++) {
      const i = Math.round(clamp(days * (1 + k * 0.012), 0, prices.length - 1) * SAMPLES);
      min += low[i];
      max += high[i];
      n++;
    }
    return [min / n, max / n];
  };
})();

function draw(canvas: HTMLCanvasElement, days: number) {
  const ctx = canvas.getContext('2d');
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!ctx || !w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const right = w - Math.max(28, w * 0.08);
  const top = 24;
  const bottom = h - 56;
  const [min, max] = limits(days);
  const x = (ago: number) => right - (ago / days) * right;
  const y = (price: number) => bottom - ((price - min) / (max - min)) * (bottom - top);

  const line = new Path2D();
  const last = Math.min(curve.length - 1, Math.ceil((days + 1) * SAMPLES));
  for (let i = 0; i <= last; i++) line.lineTo(x(i / SAMPLES), y(curve[i]));

  /* Dot grid under the line, fading down */
  ctx.save();
  const area = new Path2D(line);
  area.lineTo(x(last / SAMPLES), h);
  area.lineTo(right, h);
  area.closePath();
  ctx.clip(area);
  ctx.fillStyle = LINE;
  const step = w < 600 ? 12 : 18;
  for (let gy = top; gy < bottom + 20; gy += step) {
    ctx.globalAlpha = 0.75 * clamp(1 - (gy - top) / (bottom + 20 - top)) + 0.05;
    for (let gx = right; gx > 0; gx -= step) ctx.fillRect(gx - 1, gy - 1, 2, 2);
  }
  ctx.restore();

  /* Where the shorter ranges began: they stay in place in time while the window grows */
  ctx.font = '12px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ['1M', '3M', '6M'].forEach((label, i) => {
    const gx = x(RANGES[i]);
    const alpha = clamp((days / RANGES[i] - 1.04) / 0.3);
    if (!alpha) return;
    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(gx, y(priceAt(RANGES[i])));
    ctx.lineTo(gx, h - 26);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = alpha * 0.75;
    ctx.fillStyle = '#fff';
    ctx.fillText(label, gx, h - 8);
  });

  ctx.globalAlpha = 1;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = w < 600 ? 2.5 : 3.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke(line);

  ctx.beginPath();
  ctx.arc(right, y(prices[0]), w < 600 ? 5 : 7, 0, Math.PI * 2);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.stroke();
}

function bind(host: HTMLElement): (() => void) | undefined {
  const canvas = host.querySelector('canvas');
  const change = host.querySelector<HTMLElement>('[data-change]');
  const thumb = host.querySelector<HTMLElement>('[data-thumb]');
  const labels = [...host.querySelectorAll<HTMLElement>('[data-label]')];
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('[data-range]')];
  if (!canvas || !change || !thumb) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort = new AbortController();
  const { signal } = abort;
  let picked = RANGES.length - 1;
  let current = -1;
  let raf = 0;
  let before = 0;

  const travel = () => host.offsetHeight - window.innerHeight;
  const goal = () => {
    if (reduced) return picked;
    return rangeAt(clamp(-host.getBoundingClientRect().top / Math.max(1, travel())));
  };

  const render = () => {
    const days = daysAt(current);
    draw(canvas, days);
    const text = changeAt(days);
    change.textContent = text;
    change.classList.toggle('is-down', text.startsWith('−'));
    const near = Math.round(current);
    labels.forEach((label, i) => {
      label.style.transform = `translateY(${((i - current) * 100).toFixed(1)}%)`;
    });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === near)));
    thumb.style.transform = `translateX(${current * 100}%)`;
  };

  const tick = (now: number) => {
    raf = 0;
    const target = goal();
    const dt = before ? Math.min(64, now - before) : 16;
    before = now;
    if (reduced || current < 0) current = target;
    else current += (target - current) * (1 - Math.exp(-dt / 110));
    if (Math.abs(target - current) < 0.0008) current = target;
    render();
    if (current !== target) raf = requestAnimationFrame(tick);
    else before = 0;
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  buttons.forEach((button, i) =>
    button.addEventListener(
      'click',
      () => {
        picked = i;
        if (reduced) return request();
        const middle = i === 0 ? 0 : (HOLDS[i][0] + HOLDS[i][1]) / 2;
        const top = host.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + middle * travel(), behavior: 'smooth' });
      },
      { signal },
    ),
  );
  window.addEventListener('scroll', request, { passive: true, signal });
  const resize = new ResizeObserver(request);
  resize.observe(canvas);
  request();

  return () => {
    abort.abort();
    resize.disconnect();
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
