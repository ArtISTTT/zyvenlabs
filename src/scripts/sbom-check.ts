// The free SBOM check: validate the file here (size, JSON), post it to the portal, render the
// result. The response contract is in cralabs/docs/public-sbom-check-brief.md. Nothing about the
// file is stored: no storage APIs, no analytics events, and the File object is dropped on reset.
// Everything from the response is set as text, never as HTML: component names come from the file.
import { sbomCheck as copy } from '@content/sbom-check';

type Severity = 'critical' | 'high' | 'medium' | 'low' | 'unknown';

export interface CheckResult {
  format: 'cyclonedx' | 'spdx';
  specVersion: string;
  summary: { components: number; ecosystems: { name: string; count: number }[]; matchable: number };
  quality: {
    score: 'good' | 'fair' | 'poor';
    issues: { code: string; count: number; examples: string[]; fix: string }[];
  };
  vulnerabilities: {
    total: number;
    kev: number;
    bySeverity: Record<Severity, number>;
    top: {
      id: string;
      aliases: string[];
      component: string;
      purl: string;
      severity: Severity;
      cvss: number | null;
      kev: boolean;
      fixedIn: string | null;
    }[];
  };
  truncated: boolean;
  generatedAt: string;
}

const root = document.querySelector<HTMLElement>('[data-sbom-check]');

/** A DOM element with text children only. */
function h(
  tag: string,
  attrs: Record<string, string> = {},
  ...children: (Node | string | null | false)[]
): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const child of children) if (child) el.append(child);
  return el;
}

const fmt = (n: number) => n.toLocaleString('en-US');
const sevChip: Record<Severity, string> = {
  critical: 'chip chip-bad',
  high: 'chip chip-signal',
  medium: 'chip',
  low: 'chip',
  unknown: 'chip',
};

export function render(r: CheckResult, trialUrl: string): HTMLElement {
  const t = copy.results;
  const frag = h('div');

  if (r.truncated) frag.append(h('p', { class: 'chip chip-signal' }, t.truncated));

  // 1. Summary.
  const cell = (label: string, value: string, note?: string, cls = '') =>
    h(
      'div',
      {},
      h('dt', {}, label),
      h('dd', { class: cls }, value, note ? h('span', { class: 'note' }, note) : null),
    );
  frag.append(
    h(
      'dl',
      { class: 'summary' },
      cell(t.summary.components, fmt(r.summary.components)),
      cell(
        t.summary.ecosystems,
        fmt(r.summary.ecosystems.length),
        r.summary.ecosystems.map((e) => e.name).join(', '),
      ),
      cell(
        t.summary.matchable,
        `${fmt(r.summary.matchable)} of ${fmt(r.summary.components)}`,
        t.summary.matchableNote,
      ),
      cell(t.summary.vulnerabilities, fmt(r.vulnerabilities.total)),
      cell(
        t.summary.kev,
        fmt(r.vulnerabilities.kev),
        undefined,
        r.vulnerabilities.kev ? 'kev' : '',
      ),
    ),
  );

  // 2. Quality.
  const scoreChip = { good: 'chip chip-ok', fair: 'chip chip-signal', poor: 'chip chip-bad' }[
    r.quality.score
  ];
  frag.append(
    h('h2', {}, t.quality.title, h('span', { class: scoreChip }, t.quality.score[r.quality.score])),
  );
  if (r.quality.issues.length === 0) frag.append(h('p', {}, t.quality.none));
  else
    frag.append(
      h(
        'ul',
        { class: 'issues' },
        ...r.quality.issues.map((issue) =>
          h(
            'li',
            { class: 'issue' },
            h(
              'div',
              { class: 'issue-head' },
              h('span', {}, t.quality.issues[issue.code] ?? issue.code),
              h('span', { class: 'mono' }, fmt(issue.count)),
            ),
            h('p', {}, issue.fix),
            issue.examples.length
              ? h('p', { class: 'examples' }, `${t.quality.examples}: ${issue.examples.join(', ')}`)
              : null,
          ),
        ),
      ),
    );

  // 3. Vulnerabilities.
  frag.append(h('h2', {}, t.vulns.title));
  const sevs: Severity[] = ['critical', 'high', 'medium', 'low', 'unknown'];
  frag.append(
    h(
      'p',
      { class: 'sev-counts' },
      ...sevs
        .filter((s) => r.vulnerabilities.bySeverity[s] > 0)
        .map((s) =>
          h(
            'span',
            { class: sevChip[s] },
            `${s[0]?.toUpperCase()}${s.slice(1)} ${fmt(r.vulnerabilities.bySeverity[s])}`,
          ),
        ),
    ),
  );
  if (r.vulnerabilities.top.length === 0) frag.append(h('p', {}, t.vulns.none));
  else {
    const head = h('tr', {}, ...t.vulns.head.map((label) => h('th', { scope: 'col' }, label)));
    const rows = r.vulnerabilities.top.map((v) =>
      h(
        'tr',
        {},
        h(
          'td',
          {},
          h('span', { class: 'mono' }, v.id),
          v.kev ? ' ' : null,
          v.kev ? h('span', { class: 'chip chip-signal' }, 'KEV') : null,
        ),
        h('td', { class: 'mono' }, v.component),
        h(
          'td',
          {},
          h(
            'span',
            { class: sevChip[v.severity] },
            v.cvss === null ? v.severity : `${v.severity} ${v.cvss.toFixed(1)}`,
          ),
        ),
        h('td', { class: 'mono' }, v.fixedIn ?? '—'),
      ),
    );
    frag.append(
      h('p', { class: 't-small' }, t.vulns.top),
      h(
        'div',
        { class: 'table-scroll', tabindex: '0', role: 'region', 'aria-label': t.vulns.title },
        h('table', {}, h('thead', {}, head), h('tbody', {}, ...rows)),
      ),
    );
  }

  // 4. Call to action, when there is something to decide.
  if (r.vulnerabilities.total > 0)
    frag.append(
      h(
        'aside',
        { class: 'cta' },
        h('p', { class: 'cta-title' }, t.cta.title(r.vulnerabilities.total)),
        h('p', {}, t.cta.body),
        h(
          'p',
          {},
          h('a', { href: trialUrl, class: 'btn btn-primary', rel: 'noopener' }, t.cta.button),
        ),
      ),
    );
  return frag;
}

if (root) {
  const api = root.dataset['api'] ?? '';
  const max = Number(root.dataset['max'] ?? 0);
  const trial = root.dataset['trial'] ?? '';
  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const drop = q<HTMLLabelElement>('[data-drop]');
  const input = q<HTMLInputElement>('[data-file]');
  const progress = q('[data-progress]');
  const error = q('[data-error]');
  const results = q('[data-results]');
  const again = q('[data-again]');

  const show = (state: 'idle' | 'busy' | 'error' | 'done', message = '') => {
    if (drop) drop.hidden = state === 'busy' || state === 'done';
    if (progress) progress.hidden = state !== 'busy';
    if (error) {
      error.hidden = state !== 'error';
      error.textContent = message;
    }
    if (results) results.hidden = state !== 'done';
    if (again) again.hidden = state !== 'done';
  };

  async function check(file: File) {
    if (file.size > max) return show('error', copy.errors.tooBig);
    try {
      JSON.parse(await file.text());
    } catch {
      return show('error', copy.errors.notJson);
    }

    show('busy');
    const body = new FormData();
    body.append('file', file);
    let response: Response;
    try {
      response = await fetch(api, { method: 'POST', body, credentials: 'omit' });
    } catch {
      return show('error', copy.errors.network);
    }

    if (response.status === 413) return show('error', copy.errors.tooBig);
    if (response.status === 429) return show('error', copy.errors.rateLimited);
    if (response.status === 400) {
      // The brief promises a human-readable reason from the parser; its exact shape is not fixed,
      // so take `message`, then `error`, then plain text.
      const text = await response.text();
      let reason = text;
      try {
        const json = JSON.parse(text) as { message?: string; error?: string };
        reason = json.message ?? json.error ?? text;
      } catch {
        // Plain text body.
      }
      return show('error', reason ? `${copy.errors.unreadable} ${reason}` : copy.errors.unreadable);
    }
    if (!response.ok) return show('error', copy.errors.server);

    let data: CheckResult;
    try {
      data = (await response.json()) as CheckResult;
    } catch {
      return show('error', copy.errors.server);
    }
    if (results) {
      results.replaceChildren(render(data, trial));
      show('done');
      results.focus();
    }
  }

  input?.addEventListener('change', () => {
    const file = input.files?.[0];
    if (file) void check(file);
  });

  if (drop) {
    drop.addEventListener('dragover', (e) => {
      e.preventDefault();
      drop.dataset['over'] = '';
    });
    drop.addEventListener('dragleave', () => delete drop.dataset['over']);
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      delete drop.dataset['over'];
      const file = e.dataTransfer?.files[0];
      if (file) void check(file);
    });
  }

  q('[data-reset]')?.addEventListener('click', () => {
    if (input) input.value = '';
    results?.replaceChildren();
    show('idle');
    input?.focus();
  });
}
