// The in-scope check picks its outcome in CSS. This only announces the new outcome to screen readers.
const form = document.querySelector<HTMLElement>('[data-scope]');
const live = form?.querySelector<HTMLElement>('[data-scope-live]');

if (form && live) {
  form.addEventListener('change', () => {
    const key = [1, 2, 3]
      .map((n) => form.querySelector<HTMLInputElement>(`input[name="scope-q${n}"]:checked`)?.value)
      .join('');
    live.textContent = form.querySelector(`[data-scope-result="${key}"]`)?.textContent ?? '';
  });
}
