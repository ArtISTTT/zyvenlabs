// Drawings draw themselves in once, when they scroll into view. Every drawing is complete in the
// HTML; this only hides the ones that start below the fold and reveals them on arrival.
const figures = document.querySelectorAll<HTMLElement>('[data-draw]');
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (figures.length && !still && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.replace('will-draw', 'is-drawing');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.3 },
  );
  for (const figure of figures) {
    if (figure.getBoundingClientRect().top < window.innerHeight * 0.85) continue;
    figure.classList.add('will-draw');
    observer.observe(figure);
  }
}
