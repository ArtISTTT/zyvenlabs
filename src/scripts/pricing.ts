// Pricing: the month / year switch. A radio group: click, or arrow keys between the two options.
const group = document.querySelector<HTMLElement>('[data-period-switch]');
const plans = document.querySelector<HTMLElement>('.plans[data-period]');

if (group && plans) {
  const options = [...group.querySelectorAll<HTMLButtonElement>('[data-period]')];

  const select = (option: HTMLButtonElement, focus = false) => {
    for (const o of options) {
      const on = o === option;
      o.setAttribute('aria-checked', String(on));
      o.tabIndex = on ? 0 : -1;
    }
    plans.dataset['period'] = option.dataset['period'] ?? 'monthly';
    if (focus) option.focus();
  };

  for (const option of options) {
    option.addEventListener('click', () => select(option));
    option.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const next = options[(options.indexOf(option) + 1) % options.length];
      if (next) select(next, true);
    });
  }
  const first = options[0];
  if (first) select(first);
}
