// Regulation Timeline. The markup is a complete ordered list that scrolls sideways on its own.
// This script adds: scroll-scrubbing on large screens with a fine pointer, arrow-key navigation,
// tap to open a note, and a daily refresh of everything that depends on today's date.
import { daysBetween, formatDate, todayInBrussels } from '@/lib/dates';
import { isInForce } from '@/lib/status';
import { isNearToday, position } from '@/lib/timeline';

const section = document.querySelector<HTMLElement>('[data-timeline]');
const viewport = section?.querySelector<HTMLElement>('[data-tl-viewport]');
const track = section?.querySelector<HTMLElement>('[data-tl-track]');
const plot = section?.querySelector<HTMLElement>('[data-tl-plot]');

if (section && viewport && track && plot) {
  const events = [...section.querySelectorAll<HTMLElement>('[data-tl-event]')];
  const triggers = events.map((event) => event.querySelector<HTMLButtonElement>('button'));
  const range = { start: section.dataset['start'] ?? '', end: section.dataset['end'] ?? '' };

  /* Today: cursor position, solid/dotted split, in-force dots and the day count. */
  const refreshToday = () => {
    const today = todayInBrussels();
    plot.style.setProperty('--today', position(today, range).toFixed(5));
    const label = section.querySelector('[data-tl-today]');
    if (label) {
      label.textContent = formatDate(today);
      label.setAttribute('datetime', today);
    }

    for (const event of events) {
      const date = event.dataset['date'] ?? '';
      const inForce = isInForce(date, today);
      event.dataset['inForce'] = String(inForce);
      event.dataset['nearToday'] = String(isNearToday(date, today));
      const state = event.querySelector('[data-tl-state]');
      if (state) state.textContent = inForce ? 'In force.' : 'Not yet in force.';
    }

    const dim = section.querySelector<HTMLElement>('[data-tl-dim]');
    const days = dim?.querySelector('[data-tl-days]');
    if (dim && days) {
      const left = daysBetween(today, dim.dataset['target'] ?? today);
      dim.hidden = left <= 0;
      days.textContent = `${left} ${left === 1 ? 'day' : 'days'}`;
    }
  };
  refreshToday();
  window.setInterval(refreshToday, 3_600_000);

  /* Scrubbing: vertical scroll progress through the section drives a horizontal translate. */
  const scrubQuery = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (min-width: 64rem) and (min-height: 44rem) and (prefers-reduced-motion: no-preference)',
  );
  let scrub = false;
  let onScreen = false;
  let frame = 0;
  let x = 0;
  let last = 0;

  const dim = section.querySelector<HTMLElement>('[data-tl-dim]');
  const dimLabel = dim?.querySelector<HTMLElement>('[data-tl-days]');

  // In scrub mode nothing scrolls, so `position: sticky` on the day count has no effect. Do the same by hand.
  const pinDayCount = () => {
    if (!dim || !dimLabel) return;
    const start = plot.offsetLeft + dim.offsetLeft;
    const room = dim.offsetWidth - dimLabel.offsetWidth - 24;
    const wanted = x + plot.offsetLeft - start;
    dimLabel.style.transform = scrub
      ? `translateX(${Math.min(Math.max(0, room), Math.max(0, wanted))}px)`
      : '';
  };

  const maxShift = () => Math.max(0, track.offsetWidth - viewport.clientWidth);
  const scrollSpan = () => section.offsetHeight - window.innerHeight;
  const progress = () => {
    const span = scrollSpan();
    return span > 0 ? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / span)) : 0;
  };

  // Exponential approach with a ~110ms time constant: a critically damped spring, without overshoot.
  const tick = (now: number) => {
    const target = progress() * maxShift();
    const dt = Math.min(64, now - last);
    last = now;
    x += (target - x) * (1 - Math.exp(-dt / 110));
    if (Math.abs(target - x) < 0.2) x = target;
    track.style.transform = `translate3d(${-x}px,0,0)`;
    pinDayCount();
    frame = x === target ? 0 : requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!scrub || !onScreen || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const setMode = () => {
    scrub = scrubQuery.matches;
    section.classList.toggle('is-scrub', scrub);
    cancelAnimationFrame(frame);
    frame = 0;
    if (scrub) {
      viewport.scrollLeft = 0;
      x = progress() * maxShift();
      track.style.transform = `translate3d(${-x}px,0,0)`;
    } else {
      track.style.transform = '';
    }
    pinDayCount();
  };

  // Hide the solid traces only if the section starts below the fold; they draw in when it arrives.
  if (section.getBoundingClientRect().top > window.innerHeight) section.classList.add('will-draw');

  new IntersectionObserver(([entry]) => {
    onScreen = Boolean(entry?.isIntersecting);
    if (onScreen) section.classList.remove('will-draw');
    wake();
  }).observe(section);

  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', wake, { passive: true });
  scrubQuery.addEventListener('change', setMode);
  setMode();

  /* Bring an event into view: by scrolling the page in scrub mode, the strip otherwise. */
  const reveal = (event: HTMLElement) => {
    if (!scrub) {
      event.scrollIntoView({ inline: 'center', block: 'nearest' });
      return;
    }
    const centre = plot.offsetLeft + event.offsetLeft - viewport.clientWidth / 2;
    const shift = Math.min(maxShift(), Math.max(0, centre));
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (shift / (maxShift() || 1)) * scrollSpan() });
  };

  /* Notes: tap or click toggles, Escape closes. Hover and focus are handled in CSS. */
  const close = (except?: HTMLElement) => {
    for (const [i, event] of events.entries()) {
      if (event === except) continue;
      event.removeAttribute('data-open');
      triggers[i]?.setAttribute('aria-expanded', 'false');
    }
  };

  for (const [i, event] of events.entries()) {
    const trigger = triggers[i];
    if (!trigger) continue;
    trigger.addEventListener('click', () => {
      const open = event.toggleAttribute('data-open');
      trigger.setAttribute('aria-expanded', String(open));
      close(open ? event : undefined);
    });
    trigger.addEventListener('focus', () => reveal(event));
  }

  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Node) || !section.contains(e.target)) close();
  });

  /* Keyboard: left and right move between events in date order, Home and End jump to the ends. */
  section.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      close();
      return;
    }
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const active = document.activeElement;
    const index = triggers.findIndex((t) => t === active);
    let next = -1;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = triggers.length - 1;
    else if (step && index >= 0) next = index + step;
    else if (step && active === viewport) next = step > 0 ? 0 : triggers.length - 1;
    if (next < 0 || next >= triggers.length) return;
    e.preventDefault();
    triggers[next]?.focus({ preventScroll: scrub });
  });
}
