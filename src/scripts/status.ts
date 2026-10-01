// The deadline strip is rendered at build time. This corrects it to today's date on load and
// again every hour, so a build that is a few days old still counts right.
import { todayInBrussels } from '@/lib/dates';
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

update();
window.setInterval(update, 3_600_000);
