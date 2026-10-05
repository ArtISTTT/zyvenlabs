// Writes the dev.to copy of an article: docs/syndication/<slug>.devto.md, with canonical_url
// pointing back to zyvenlabs.com. Same text as the page, from the same content module.
//
//   npm run syndicate -- vex-justification-which-one
//
// Links become absolute. {verify} notes are left out of the text and listed in a comment at the
// top instead: while any are open, the copy is not ready to post. `published: false` keeps it a
// draft on dev.to even if it is sent through their API.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SITE = 'https://zyvenlabs.com';
const TAGS = ['embedded', 'security', 'cra'];

const slug = process.argv[2];
if (!slug) {
  console.error('Usage: npm run syndicate -- <slug>');
  process.exit(1);
}

const { article } = await import(`../content/articles/${slug}.ts`);
// The same headings as the page (content/writing.ts, which Node cannot import without a bundler).
const FAQ = 'Questions people ask';
const SOURCES = 'Sources';
const open = [];

/** Rich markup to Markdown: the syntax is already Markdown, except links and verify notes. */
function md(text) {
  return text
    .replace(/\{verify(?::\s*([^}]*))?\}/g, (_, note) => {
      open.push(note ?? '(no note)');
      return '';
    })
    .replace(/\]\((\/[^)]*)\)/g, (_, href) => `](${SITE}${href})`);
}

const fence = (code, lang = '') => `\`\`\`${lang}\n${code}\n\`\`\``;
const langOf = (label = '', code = '') =>
  label === 'Shell' ? 'sh' : /\.json\b/.test(label) || /^\s*[[{"]/.test(code) ? 'json' : '';

function table(block) {
  const row = (cells) => `| ${cells.map((c) => md(c).replace(/\|/g, '\\|')).join(' | ')} |`;
  return [
    `*${md(block.caption)}*`,
    '',
    row(block.head),
    `| ${block.head.map(() => '---').join(' | ')} |`,
    ...block.rows.map(row),
  ].join('\n');
}

function block(b) {
  switch (b.type) {
    case 'p':
      return md(b.text);
    case 'h3':
      return `### ${md(b.text)}`;
    case 'ul':
      return b.items.map((i) => `- ${md(i)}`).join('\n');
    case 'ol':
      return b.items.map((i, n) => `${n + 1}. ${md(i)}`).join('\n');
    case 'dl':
      return b.items.map((i) => `**${md(i.term)}.** ${md(i.detail)}`).join('\n\n');
    case 'myth':
      return `**“${md(b.claim)}”** ${md(b.answer)}`;
    case 'figure':
      return `*${md(b.caption)}*`;
    case 'code':
      return [
        b.label && b.label !== 'Shell' ? `*${b.label}*` : '',
        fence(b.code, langOf(b.label, b.code)),
      ]
        .filter(Boolean)
        .join('\n\n');
    case 'output':
      return `*Output*\n\n${fence(b.code, 'text')}`;
    case 'table':
      return table(b);
    case 'entry':
      return [
        `### ${b.n}. \`${b.name}\``,
        md(b.claim),
        ...b.fields.map((f) => `**${md(f.term)}.** ${md(f.detail)}`),
      ].join('\n\n');
    default:
      throw new Error(`No Markdown for block type ${b.type}`);
  }
}

for (const source of article.sources)
  if (source.verify) open.push(`source "${source.label}": ${source.verify}`);

const url = `${SITE}${article.meta.path}`;
const parts = [md(article.lead)];
for (const section of article.sections) {
  parts.push(`## ${md(section.heading)}`, ...section.blocks.map(block));
}
if (article.faq?.length) {
  parts.push(`## ${FAQ}`);
  for (const { q, a } of article.faq) parts.push(`### ${md(q)}`, md(a));
}
parts.push(
  `## ${SOURCES}`,
  article.sources.map((s) => `- [${s.label}](${s.url}), ${s.publisher}`).join('\n'),
  `*First published on [zyvenlabs.com](${url}), where it is kept up to date${article.files?.length ? ' and its files can be downloaded' : ''}. Written by Artem Gazukin, founder of Zyven Labs.*`,
);
const body = parts.join('\n\n');

const yaml = (s) => JSON.stringify(s);
const front = [
  '---',
  `title: ${yaml(article.h1)}`,
  'published: false',
  `description: ${yaml(article.meta.description)}`,
  `tags: ${TAGS.join(', ')}`,
  `canonical_url: ${url}`,
  '---',
].join('\n');

const notice = open.length
  ? `<!--\nNOT READY TO POST: ${open.length} verify notes are open on the page. Resolve them in content/articles/${slug}.ts,\nregenerate with \`npm run syndicate -- ${slug}\`, and delete nothing by hand.\n${[...new Set(open)].map((n) => `  - ${n}`).join('\n')}\n-->\n\n`
  : '';

const out = path.resolve('docs/syndication', `${slug}.devto.md`);
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, `${front}\n\n${notice}${body}\n`);
console.log(
  `syndicate: wrote ${path.relative(process.cwd(), out)} (${open.length} open verify notes)`,
);
