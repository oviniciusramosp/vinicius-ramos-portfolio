/** [data-body-map]: selects the injection site nearest to the pointer (or tap). */

/** Farther than this (in the map's 300×500 units) the selection stays as it is */
const REACH = 70;
/** Space between the label and the edge of the card */
const EDGE = 8;

function bind(host: HTMLElement) {
  const box = host.querySelector<HTMLElement>('[data-body-map-box]');
  const ring = host.querySelector<HTMLElement>('[data-body-map-ring]');
  const label = host.querySelector<HTMLElement>('[data-body-map-label]');
  const points = [...host.querySelectorAll<SVGCircleElement>('[data-label]')].map((el) => ({
    el,
    x: Number(el.getAttribute('cx')),
    y: Number(el.getAttribute('cy')),
  }));
  if (!box || !ring || !label || !points.length) return;
  let selected = points.find((p) => p.el.classList.contains('is-selected')) ?? points[0];

  const keepLabelInside = () => {
    const card = host.getBoundingClientRect();
    const map = box.getBoundingClientRect();
    const center = map.left - card.left + (selected.x / 300) * map.width;
    const half = label.offsetWidth / 2;
    const inside = Math.max(half + EDGE, Math.min(center, card.width - half - EDGE));
    label.style.setProperty('--shift', `${inside - center}px`);
  };

  const onPointer = (event: PointerEvent) => {
    const map = box.getBoundingClientRect();
    const x = ((event.clientX - map.left) / map.width) * 300;
    const y = ((event.clientY - map.top) / map.height) * 500;
    const distance = (p: (typeof points)[number]) => Math.hypot(p.x - x, p.y - y);
    const nearest = points.reduce((a, b) => (distance(b) < distance(a) ? b : a));
    if (nearest === selected || distance(nearest) > REACH) return;

    selected.el.classList.remove('is-selected');
    nearest.el.classList.add('is-selected');
    selected = nearest;
    label.textContent = nearest.el.dataset.label ?? '';
    box.style.setProperty('--x', String(nearest.x));
    box.style.setProperty('--y', String(nearest.y));
    keepLabelInside();
    // Start the ring from the new point
    for (const animation of ring.getAnimations()) animation.currentTime = 0;
  };

  host.addEventListener('pointermove', onPointer);
  host.addEventListener('pointerdown', onPointer);
  new ResizeObserver(keepLabelInside).observe(host);
  document.fonts?.ready.then(keepLabelInside);
}

export function bootBodyMaps() {
  document.querySelectorAll<HTMLElement>('[data-body-map]:not([data-ready])').forEach((host) => {
    host.dataset.ready = '';
    bind(host);
  });
}
