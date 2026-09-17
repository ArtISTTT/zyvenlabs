// Header: hairline and blur once the first 80px have scrolled away, and the mobile menu overlay.
const header = document.querySelector<HTMLElement>('[data-header]');
const sentinel = document.querySelector('[data-scroll-sentinel]');

if (header && sentinel) {
  new IntersectionObserver(([entry]) => {
    header.toggleAttribute('data-scrolled', !entry?.isIntersecting);
  }).observe(sentinel);
}

const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
if (menu) {
  document.querySelector('[data-menu-open]')?.addEventListener('click', () => menu.showModal());
  menu.querySelector('[data-menu-close]')?.addEventListener('click', () => menu.close());
  // The overlay only exists below the md breakpoint. Close it if the window grows past that.
  window.matchMedia('(min-width: 48rem)').addEventListener('change', (e) => {
    if (e.matches && menu.open) menu.close();
  });
}
