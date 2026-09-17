/**
 * The Zyven Labs mark: one rising edge from the timing diagram, with the dot that means "in force".
 * Drawn as paths so it needs no font. Used for the favicon, the touch icon and the structured-data logo.
 */
const LIGHT = { paper: '#f2f4f7', ink: '#0b2545', amber: '#b26a00' };
const DARK = { ink: '#eaf0f8', amber: '#ffbf47' };

const EDGE = 'M5 22.5H15.5V9.5H27';

/** Favicon: transparent, and it follows the browser's color scheme. */
export function faviconSvg(): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
    `<style>path{stroke:${LIGHT.ink}}circle{fill:${LIGHT.amber}}` +
    `@media (prefers-color-scheme:dark){path{stroke:${DARK.ink}}circle{fill:${DARK.amber}}}</style>` +
    `<path d="${EDGE}" fill="none" stroke-width="3" stroke-linecap="square"/>` +
    `<circle cx="15.5" cy="9.5" r="4"/></svg>`
  );
}

/** Solid version on paper, for PNG icons. `inset` shrinks the drawing inside the square. */
export function iconSvg(size: number, inset = 0.16): string {
  const scale = (size * (1 - inset * 2)) / 32;
  const offset = size * inset;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<rect width="${size}" height="${size}" fill="${LIGHT.paper}"/>` +
    `<g transform="translate(${offset} ${offset}) scale(${scale})">` +
    `<path d="${EDGE}" fill="none" stroke="${LIGHT.ink}" stroke-width="3" stroke-linecap="square"/>` +
    `<circle cx="15.5" cy="9.5" r="4" fill="${LIGHT.amber}"/></g></svg>`
  );
}
