// Home page only: the deadline strip, and the 24-hour clock in the hero's review queue.
import './status';

// The demo deadline counts down once the queue has resolved. With reduced motion it stays still.
const due = document.querySelectorAll<HTMLElement>('[data-due]');
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (due.length && !still) {
  const toSeconds = (hms: string) =>
    hms.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  const format = (s: number) =>
    `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

  const start = performance.now();
  const tick = () => {
    const elapsed = Math.floor((performance.now() - start) / 1000);
    for (const el of due) {
      const left = Math.max(0, toSeconds(el.dataset['due'] ?? '0') - elapsed);
      el.textContent = format(left);
    }
  };
  window.setInterval(tick, 1000);
}
