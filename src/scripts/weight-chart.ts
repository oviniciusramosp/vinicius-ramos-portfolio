/** Plays the entrance of [data-weight-chart] once, when most of the chart is in view. */
import { whenPageVisible } from './page-reveal';

export function bootWeightCharts() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll<HTMLElement>('[data-weight-chart]:not([data-ready])').forEach((host) => {
    host.dataset.ready = '';
    host.classList.add('is-waiting');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        host.classList.replace('is-waiting', 'is-drawing');
      },
      { threshold: 0.6 },
    );
    whenPageVisible(() => observer.observe(host));
  });
}
