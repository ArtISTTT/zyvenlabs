// Theme follows the system until the reader picks one. The choice is kept in localStorage
// and applied before first paint by the inline script in Base.astro.
const root = document.documentElement;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

const current = (): 'light' | 'dark' => {
  const chosen = root.getAttribute('data-theme');
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return systemDark.matches ? 'dark' : 'light';
};

function label() {
  const next = current() === 'dark' ? 'light' : 'dark';
  for (const button of document.querySelectorAll<HTMLElement>('[data-theme-toggle]')) {
    const text = `Switch to ${next} theme`;
    if (button.dataset['themeToggle'] === 'text') button.textContent = text;
    else button.setAttribute('aria-label', text);
  }
}

function toggle() {
  const next = current() === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Private mode or storage disabled: the choice lasts for this page view.
  }
  const color = next === 'dark' ? '#0d2748' : '#f2f4f7';
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute('content', color);
  }
  label();
}

for (const button of document.querySelectorAll('[data-theme-toggle]')) {
  button.addEventListener('click', toggle);
}
systemDark.addEventListener('change', label);
label();
