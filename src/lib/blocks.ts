/**
 * HTML for long-form blocks, as strings. The page and the RSS feed both use this, so the feed's
 * full text is the page's text. Figures are Astro components and are drawn by the layout; the
 * feed shows their caption instead.
 */
import { escapeHtml, plain, rich } from './rich';
import type { LongformBlock } from '@content/types';

export type TextBlock = Exclude<LongformBlock, { type: 'figure' }>;

const items = (tag: 'ul' | 'ol', list: string[]) =>
  `<${tag}>${list.map((item) => `<li>${rich(item)}</li>`).join('')}</${tag}>`;

// A scrolling block has to be reachable by keyboard, or its overflow cannot be read without a mouse.
const code = (source: string, label?: string, kind = 'code') =>
  `<figure class="${kind}">${label ? `<figcaption>${escapeHtml(label)}</figcaption>` : ''}` +
  `<pre tabindex="0"><code>${escapeHtml(source)}</code></pre></figure>`;

function table(block: Extract<LongformBlock, { type: 'table' }>): string {
  const caption = `table-${block.id}`;
  const head = block.head.map((cell) => `<th scope="col">${rich(cell)}</th>`).join('');
  const body = block.rows
    .map(
      ([first = '', ...rest]) =>
        `<tr><th scope="row">${rich(first)}</th>${rest.map((cell) => `<td>${rich(cell)}</td>`).join('')}</tr>`,
    )
    .join('');
  return (
    `<figure class="table" id="${block.id}"><figcaption id="${caption}">${rich(block.caption)}</figcaption>` +
    `<div class="table-scroll" role="region" aria-labelledby="${caption}" tabindex="0">` +
    `<table aria-labelledby="${caption}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>` +
    `</div></figure>`
  );
}

/** The id an entry is linked by: `vulnerable_code_not_present` becomes `vulnerable-code-not-present`. */
export const entryId = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function entry(block: Extract<LongformBlock, { type: 'entry' }>): string {
  const fields = block.fields
    .map((f) => `<div><dt>${rich(f.term)}</dt><dd>${rich(f.detail)}</dd></div>`)
    .join('');
  return (
    `<div class="entry" id="${entryId(block.name)}">` +
    `<h3 class="entry-head"><span class="entry-n">${block.n}</span> ${rich(`\`${block.name}\``)}</h3>` +
    `<p class="entry-claim">${rich(block.claim)}</p>` +
    `<dl class="fields">${fields}</dl></div>`
  );
}

export function blockHtml(block: TextBlock): string {
  switch (block.type) {
    case 'p':
      return `<p>${rich(block.text)}</p>`;
    case 'h3':
      return `<h3>${rich(block.text)}</h3>`;
    case 'ul':
    case 'ol':
      return items(block.type, block.items);
    case 'dl':
      return `<dl>${block.items.map((item) => `<div><dt>${rich(item.term)}</dt><dd>${rich(item.detail)}</dd></div>`).join('')}</dl>`;
    case 'myth':
      return `<div class="myth"><h3>“${rich(block.claim)}”</h3><p>${rich(block.answer)}</p></div>`;
    case 'code':
      return code(block.code, block.label);
    case 'output':
      return code(block.code, 'Output', 'code output');
    case 'table':
      return table(block);
    case 'entry':
      return entry(block);
  }
}

const cell = (value: string) => {
  // ASCII punctuation, so the file reads the same in Excel, LibreOffice and a terminal.
  const text = plain(value)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/\u00a0/g, ' ');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** A table block as CSV (RFC 4180: CRLF line ends, quoted where needed). */
export function tableCsv(block: Extract<LongformBlock, { type: 'table' }>): string {
  return [block.head, ...block.rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
}
