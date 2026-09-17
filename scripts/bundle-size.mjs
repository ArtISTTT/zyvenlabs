// Reports the JavaScript a page ships, gzipped, and fails if the home page exceeds the budget.
// Counts external scripts and inline scripts; JSON-LD is data and is not counted.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const OUT = path.resolve('out');
const BUDGET_KB = 120;
const PAGES = ['index.html', 'cra.html', 'e-invoicing.html', 'about.html'];

const kb = (bytes) => (bytes / 1024).toFixed(2).padStart(7) + ' kB';
let failed = false;

for (const page of PAGES) {
  const html = await readFile(path.join(OUT, page), 'utf8');
  const rows = [];

  for (const [, src] of html.matchAll(/<script[^>]*\bsrc="([^"]+)"[^>]*>/g)) {
    const file = await readFile(path.join(OUT, src));
    rows.push([src, file.length, gzipSync(file).length]);
  }
  let n = 0;
  for (const [, attrs, body] of html.matchAll(
    /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g,
  )) {
    if (attrs.includes('application/ld+json')) continue;
    n += 1;
    rows.push([`(inline script ${n})`, Buffer.byteLength(body), gzipSync(body).length]);
  }
  // Modules imported by the entry scripts.
  for (const [src] of [...rows]) {
    if (src.startsWith('(')) continue;
    const code = await readFile(path.join(OUT, src), 'utf8');
    for (const [, dep] of code.matchAll(/from\s*"(\.\/[^"]+\.js)"|import\s*"(\.\/[^"]+\.js)"/g)) {
      const depPath = path.posix.join(path.posix.dirname(src), dep);
      if (rows.some(([name]) => name === depPath)) continue;
      const file = await readFile(path.join(OUT, depPath));
      rows.push([depPath, file.length, gzipSync(file).length]);
    }
  }

  const raw = rows.reduce((sum, r) => sum + r[1], 0);
  const gz = rows.reduce((sum, r) => sum + r[2], 0);
  console.log(`\n/${page === 'index.html' ? '' : page.replace('.html', '')}`);
  for (const [name, r, g] of rows) console.log(`  ${kb(g)} gzip ${kb(r)} raw  ${name}`);
  console.log(`  ${kb(gz)} gzip ${kb(raw)} raw  TOTAL (budget ${BUDGET_KB} kB gzip)`);
  if (page === 'index.html' && gz / 1024 > BUDGET_KB) failed = true;
}

if (failed) {
  console.error(`\nHome page JavaScript is over the ${BUDGET_KB} kB budget.`);
  process.exit(1);
}
