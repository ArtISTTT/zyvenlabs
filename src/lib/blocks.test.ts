import { describe, expect, it } from 'vitest';
import { blockHtml, tableCsv } from './blocks';

describe('block HTML', () => {
  it('sets a command in a keyboard-reachable pre, escaped', () => {
    expect(blockHtml({ type: 'code', code: 'grep "<x>" a && b' })).toBe(
      '<figure class="code"><pre tabindex="0"><code>grep &quot;&lt;x&gt;&quot; a &amp;&amp; b</code></pre></figure>',
    );
  });

  it('labels a file block with its name', () => {
    expect(blockHtml({ type: 'code', code: 'a', label: 'prj.conf' })).toContain(
      '<figcaption>prj.conf</figcaption>',
    );
  });

  it('labels output "Output"', () => {
    expect(blockHtml({ type: 'output', code: 'ok' })).toBe(
      '<figure class="code output"><figcaption>Output</figcaption><pre tabindex="0"><code>ok</code></pre></figure>',
    );
  });

  it('builds a table with column and row headers, labelled by its caption', () => {
    const html = blockHtml({
      type: 'table',
      id: 'd',
      caption: 'The *table*',
      head: ['Question', 'Answer'],
      rows: [['Is it `x`?', 'Yes']],
    });
    expect(html).toContain('<figcaption id="table-d">The <em>table</em></figcaption>');
    expect(html).toContain('role="region" aria-labelledby="table-d" tabindex="0"');
    expect(html).toContain('<th scope="col">Question</th>');
    expect(html).toContain('<th scope="row">Is it <code>x</code>?</th><td>Yes</td>');
  });

  it('keeps the pillar pages’ markup for the older blocks', () => {
    expect(blockHtml({ type: 'dl', items: [{ term: 'T', detail: 'D' }] })).toBe(
      '<dl><div><dt>T</dt><dd>D</dd></div></dl>',
    );
    expect(blockHtml({ type: 'myth', claim: 'SaaS is covered.', answer: 'It is not.' })).toBe(
      '<div class="myth"><h3>“SaaS is covered.”</h3><p>It is not.</p></div>',
    );
  });
});

describe('table CSV', () => {
  it('quotes where it must, ends lines in CRLF, and keeps to ASCII punctuation', () => {
    const csv = tableCsv({
      type: 'table',
      id: 't',
      caption: '',
      head: ['Question', 'Evidence'],
      rows: [
        ['Is the component in the product?', 'The SBOM, and a search for “renamed” copies, too'],
      ],
    });
    expect(csv).toBe(
      'Question,Evidence\r\nIs the component in the product?,"The SBOM, and a search for ""renamed"" copies, too"\r\n',
    );
  });

  it('writes link text, not markup', () => {
    const csv = tableCsv({
      type: 'table',
      id: 't',
      caption: '',
      head: ['A'],
      rows: [['[CSAF](https://x.org) `flags`{verify}']],
    });
    expect(csv).toBe('A\r\nCSAF flags\r\n');
  });
});
