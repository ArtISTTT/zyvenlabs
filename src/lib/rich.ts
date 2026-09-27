/**
 * Inline markup for copy in `content/`. Build-time only; nothing here ships to the browser.
 *
 *   [text](/url)      link; links that leave the site get rel="noopener", nothing else
 *   *text*            emphasis
 *   `text`            code
 *   {verify: note}    becomes <!-- verify: note --> so unchecked claims can be grepped in the build
 *
 * Dates written as "11 September 2026", "1 Jan 2027" or "December 2027" are wrapped in <time>.
 */
const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const MONTH =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const DATE = new RegExp(`\\b(?:(\\d{1,2}) )?(${MONTH}) (\\d{4})\\b`, 'g');
const TOKEN = /\{verify(?::\s*([^}]*))?\}|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*]+)\*/g;

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pad = (n: number | string) => String(n).padStart(2, '0');

function wrapDates(escaped: string): string {
  return escaped.replace(DATE, (match, day: string | undefined, month: string, year: string) => {
    const m = MONTHS[month.slice(0, 3).toLowerCase()];
    if (!m) return match;
    const datetime = day ? `${year}-${pad(m)}-${pad(day)}` : `${year}-${pad(m)}`;
    return `<time datetime="${datetime}">${match}</time>`;
  });
}

const text = (s: string) => wrapDates(escapeHtml(s));

export const isExternal = (href: string) => /^https?:\/\//.test(href);

export function rich(source: string): string {
  let html = '';
  let last = 0;
  for (const match of source.matchAll(TOKEN)) {
    const [whole, note, code, linkText, href, em] = match;
    html += text(source.slice(last, match.index));
    // Long identifiers (`vulnerable_code_not_in_execute_path`) may wrap after an underscore.
    if (code !== undefined) html += `<code>${escapeHtml(code).replace(/_/g, '_<wbr>')}</code>`;
    else if (linkText !== undefined && href !== undefined)
      html += `<a href="${escapeHtml(href)}"${isExternal(href) ? ' rel="noopener"' : ''}>${rich(linkText)}</a>`;
    else if (em !== undefined) html += `<em>${rich(em)}</em>`;
    else html += `<!-- verify${note ? `: ${note.replace(/--+/g, '-').trim()}` : ''} -->`;
    last = match.index + whole.length;
  }
  return html + text(source.slice(last));
}

/**
 * The words a reader sees, without markup and without verify notes. For word counts, structured
 * data and CSV, where HTML has no place.
 */
export function plain(source: string): string {
  return source.replace(
    TOKEN,
    (_whole, _note, code?: string, linkText?: string, _href?: string, em?: string) =>
      code ?? (linkText !== undefined ? plain(linkText) : em !== undefined ? plain(em) : ''),
  );
}
