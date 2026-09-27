import { describe, expect, it } from 'vitest';
import { plain, rich } from './rich';

describe('rich', () => {
  it('escapes HTML in plain text', () => {
    expect(rich('a < b & c')).toBe('a &lt; b &amp; c');
  });

  it('turns markdown-style links into anchors', () => {
    expect(rich('See [the CRA page](/cra).')).toBe('See <a href="/cra">the CRA page</a>.');
  });

  it('marks emphasis', () => {
    expect(rich('It is *not* covered.')).toBe('It is <em>not</em> covered.');
  });

  it('wraps a full date in a time element', () => {
    expect(rich('Since 11 September 2026, makers report.')).toBe(
      'Since <time datetime="2026-09-11">11 September 2026</time>, makers report.',
    );
  });

  it('wraps abbreviated months too', () => {
    expect(rich('from 1 Jan 2027')).toBe('from <time datetime="2027-01-01">1 Jan 2027</time>');
  });

  it('wraps a month and year as a month-precision time element', () => {
    expect(rich('From December 2027, every product')).toBe(
      'From <time datetime="2027-12">December 2027</time>, every product',
    );
  });

  it('does not wrap the month-year part of a full date twice', () => {
    expect(rich('11 December 2027').match(/<time/g)).toHaveLength(1);
  });

  it('does not touch dates inside link targets', () => {
    expect(rich('[text](https://example.org/1-january-2027/)')).toBe(
      '<a href="https://example.org/1-january-2027/" rel="noopener">text</a>',
    );
  });

  it('wraps dates inside link text', () => {
    expect(rich('[due 1 Jan 2027](/e-invoicing)')).toBe(
      '<a href="/e-invoicing">due <time datetime="2027-01-01">1 Jan 2027</time></a>',
    );
  });

  it('turns a verify marker into an HTML comment for the owner to grep', () => {
    expect(rich('Fines reach EUR 15 million.{verify: check Article 64}')).toBe(
      'Fines reach EUR 15 million.<!-- verify: check Article 64 -->',
    );
  });

  it('accepts a bare verify marker', () => {
    expect(rich('A claim.{verify}')).toBe('A claim.<!-- verify -->');
  });

  it('renders inline code', () => {
    expect(rich('the `<time>` element')).toBe('the <code>&lt;time&gt;</code> element');
  });

  it('lets a long identifier in code wrap after its underscores', () => {
    expect(rich('`not_affected`')).toBe('<code>not_<wbr>affected</code>');
  });

  it('marks links that leave the site with rel="noopener" and nothing else', () => {
    expect(rich('[text](https://eur-lex.europa.eu/)')).toBe(
      '<a href="https://eur-lex.europa.eu/" rel="noopener">text</a>',
    );
    expect(rich('[text](/cra)')).toBe('<a href="/cra">text</a>');
    expect(rich('[text](mailto:a@b.c)')).toBe('<a href="mailto:a@b.c">text</a>');
  });
});

describe('plain', () => {
  it('keeps link text, emphasis and code, and drops the markup', () => {
    expect(plain('See [the *CRA* page](/cra) and `west spdx`, *now*.')).toBe(
      'See the CRA page and west spdx, now.',
    );
  });

  it('drops verify notes entirely', () => {
    expect(plain('Fines reach EUR 15 million.{verify: Art. 64}')).toBe(
      'Fines reach EUR 15 million.',
    );
  });

  it('leaves plain text alone, dates included', () => {
    expect(plain('Since 11 September 2026, a < b')).toBe('Since 11 September 2026, a < b');
  });
});
