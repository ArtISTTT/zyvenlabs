// The status strip is rendered at build time. This corrects it to today's date on load and
// again just after each midnight in Brussels, so a build that is a few days old still counts right.
import { daysBetween, todayInBrussels } from '@/lib/dates';
import { statusParts } from '@/lib/status';

function update() {
  const today = todayInBrussels();
  for (const item of document.querySelectorAll<HTMLElement>('[data-status]')) {
    const date = item.dataset['date'];
    const pending = item.dataset['pending'];
    if (!date || (pending !== 'countdown' && pending !== 'date')) continue;
    const parts = statusParts({ date, pending }, today);
    const prefix = item.querySelector('[data-status-prefix]');
    const time = item.querySelector('[data-status-time]');
    if (prefix && prefix.textContent !== parts.prefix) prefix.textContent = parts.prefix;
    if (time && time.textContent?.trim() !== parts.text) time.textContent = parts.text;
    item.dataset['inForce'] = String(parts.inForce);
  }
}

// The hero's large day count follows the same clock.
function updateCountdown() {
  const today = todayInBrussels();
  for (const el of document.querySelectorAll<HTMLElement>('[data-countdown]')) {
    const days = Math.max(0, daysBetween(today, el.dataset['countdown'] ?? today));
    const count = el.querySelector<HTMLElement>('.count');
    count?.style.setProperty('--days', String(days));
    count?.style.setProperty('--digits', String(String(days).length));
    const text = el.querySelector('[data-days-text]');
    if (text) text.textContent = String(days);
    el.dataset['passed'] = String(days === 0);
  }
}

update();
updateCountdown();
window.setInterval(updateCountdown, 3_600_000);
// Check hourly; the text only changes when the Brussels date does.
window.setInterval(update, 3_600_000);
