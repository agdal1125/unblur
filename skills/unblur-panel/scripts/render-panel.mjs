#!/usr/bin/env node
/**
 * Generates an interactive, self-contained HTML Unblur panel for Orca chat inline visuals
 * (`::orca-visual{file="..."}`) or a concise Markdown summary for non-Orca hosts.
 * Zero external dependencies. Reads project GLOSSARY.md, ~/.claude/unblur/GLOSSARY.md,
 * and ~/.claude/unblur/review.tsv.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REVIEW_KINDS = ['quiz-pass', 'quiz-fail', 'used', 'radar'];
const LEITNER_DAYS = [1, 3, 7, 14, 30];
const DAY_MS = 86_400_000;

function parseArgs(argv) {
  const opts = {
    outDir: process.env.ORCA_CHAT_SCRATCH_DIR || '',
    cwd: process.cwd(),
    home: homedir(),
    markdown: false,
    today: new Date().toISOString().slice(0, 10),
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir' && argv[i + 1]) {
      opts.outDir = argv[++i];
    } else if (arg === '--cwd' && argv[i + 1]) {
      opts.cwd = argv[++i];
    } else if (arg === '--home' && argv[i + 1]) {
      opts.home = argv[++i];
    } else if (arg === '--today' && argv[i + 1]) {
      opts.today = argv[++i];
    } else if (arg === '--markdown') {
      opts.markdown = true;
    }
  }
  return opts;
}

function findProjectRoot(startDir) {
  let cur = resolve(startDir);
  while (true) {
    if (existsSync(join(cur, '.git'))) return cur;
    const parent = dirname(cur);
    if (parent === cur) return resolve(startDir);
    cur = parent;
  }
}

function readOrEmpty(filePath) {
  try {
    return readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  } catch {
    return '';
  }
}

function termKey(term) {
  return term.replace(/\*\*/g, '').trim().toLowerCase();
}

function splitCells(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());
}

export function parseLedger(markdown) {
  const lines = markdown.split('\n').filter((line) => line.trim().startsWith('|'));
  const header = lines.findIndex((line) => /Official Domain Term/i.test(line));
  if (header === -1) return [];

  const names = splitCells(lines[header] || '').map((n) => n.toLowerCase());
  const col = (prefix) => names.findIndex((n) => n.startsWith(prefix));
  const at = {
    domain: col('domain'),
    term: col('official'),
    symptom: col('symptom'),
    built: col('what we'),
    keyword: col('next-time'),
    anchor: col('code anchor'),
    project: col('project'),
  };

  return lines
    .slice(header + 1)
    .map(splitCells)
    .filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)))
    .map((row) => {
      const pick = (idx) => (idx === -1 ? '' : row[idx] || '');
      return {
        domain: pick(at.domain),
        term: pick(at.term).replace(/\*\*/g, '').trim(),
        symptom: pick(at.symptom).replace(/^"|"$/g, ''),
        built: pick(at.built),
        keyword: pick(at.keyword).replace(/^"|"$/g, ''),
        anchor: pick(at.anchor).replace(/^`|`$/g, ''),
        project: pick(at.project),
      };
    })
    .filter((t) => t.term !== '' && !/^example$/i.test(t.domain) && !/^domain term$/i.test(t.term));
}

export function mergeLedgers(project, global) {
  const held = new Set(project.map((t) => termKey(t.term)));
  return [
    ...project.map((t) => ({ ...t, scope: 'project' })),
    ...global
      .filter((t) => !held.has(termKey(t.term)))
      .map((t) => ({ ...t, scope: 'global' })),
  ];
}

export function parseReview(tsv) {
  return tsv
    .split('\n')
    .map((line) => line.split('\t').map((f) => f.trim()))
    .flatMap(([date, term, kind]) => {
      if (date && term && REVIEW_KINDS.includes(kind) && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return [{ date, term, kind }];
      }
      return [];
    });
}

function eventsOf(term, events) {
  const key = termKey(term);
  return events.filter((e) => termKey(e.term) === key);
}

export function statusOf(term, events) {
  const own = eventsOf(term, events);
  const used = own.filter((e) => e.kind === 'used').length;
  if (used >= 2) return 'settled';
  return used > 0 || own.some((e) => e.kind.startsWith('quiz')) ? 'reviewing' : 'new';
}

export function isDue(term, events, today) {
  const quizzes = eventsOf(term, events).filter((e) => e.kind.startsWith('quiz'));
  const last = quizzes.at(-1);
  if (!last) return true;
  const box = quizzes.reduce(
    (at, e) => (e.kind === 'quiz-pass' ? Math.min(at + 1, LEITNER_DAYS.length - 1) : 0),
    -1
  );
  const days = LEITNER_DAYS[Math.max(box, 0)] ?? 1;
  return Date.parse(today) - Date.parse(last.date) >= days * DAY_MS;
}

export function buildSnapshot({ cwd, home, today }) {
  const projectRoot = findProjectRoot(cwd);
  const projectPath = join(projectRoot, 'GLOSSARY.md');
  const globalDir = join(home, '.claude', 'unblur');
  const globalPath = join(globalDir, 'GLOSSARY.md');
  const reviewPath = join(globalDir, 'review.tsv');

  const projectTerms = parseLedger(readOrEmpty(projectPath));
  const globalTerms = parseLedger(readOrEmpty(globalPath));
  const events = parseReview(readOrEmpty(reviewPath));
  const merged = mergeLedgers(projectTerms, globalTerms);

  const counts = { new: 0, reviewing: 0, settled: 0 };
  const enriched = merged.map((t) => {
    const status = statusOf(t.term, events);
    counts[status] += 1;
    const due = status !== 'settled' && isDue(t.term, events, today);
    return { ...t, status, due };
  });

  const heldKeys = new Set(enriched.map((t) => termKey(t.term)));
  const radarSeen = new Map();
  for (const ev of events) {
    if (ev.kind === 'radar' && !heldKeys.has(termKey(ev.term))) {
      radarSeen.set(termKey(ev.term), { term: ev.term, date: ev.date });
    }
  }
  const radar = [...radarSeen.values()];
  const due = enriched.filter((t) => t.due);

  return {
    today,
    projectRoot,
    hasProjectLedger: existsSync(projectPath),
    hasGlobalLedger: existsSync(globalPath),
    projectCount: projectTerms.length,
    globalCount: globalTerms.length,
    counts,
    terms: enriched,
    radar,
    due,
  };
}

export function renderMarkdown(snap) {
  const mark = { new: '○', reviewing: '◐', settled: '●' };
  const lines = [
    `### Unblur Glossary`,
    `○ ${snap.counts.new} new · ◐ ${snap.counts.reviewing} reviewing · ● ${snap.counts.settled} settled (${snap.terms.length} total · ${snap.due.length} due · ${snap.radar.length} radar)`,
    '',
  ];
  if (snap.terms.length === 0) {
    lines.push('No terms yet. Build normally, then run `/glossary` to save the terms this session named.');
  } else {
    const groups = new Map();
    for (const t of snap.terms) {
      const d = t.domain || 'Other';
      groups.set(d, [...(groups.get(d) || []), t]);
    }
    for (const [domain, list] of groups) {
      lines.push(`**${domain}**`);
      for (const t of list) {
        const kw = t.keyword ? ` — \`${t.keyword}\`` : '';
        lines.push(`- ${mark[t.status]} **${t.term}**${kw}`);
      }
      lines.push('');
    }
  }
  if (snap.radar.length > 0) {
    lines.push(`**Radar Backlog (${snap.radar.length})**`);
    for (const r of snap.radar) {
      lines.push(`- ${r.term} (${r.date})`);
    }
    lines.push('');
  }
  if (snap.due.length > 0) {
    lines.push(`**Due for Review (${snap.due.length})**: ${snap.due.slice(0, 12).map((t) => t.term).join(', ')} — run \`/unblur-quiz\`.`);
  }
  return lines.join('\n').trim();
}

export function renderHtml(snap) {
  const safeJson = JSON.stringify(snap).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Unblur Glossary</title>
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--background, #ffffff);
    color: var(--foreground, #171717);
    font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
    font-size: 13px;
    line-height: 1.45;
  }
  .ub-root {
    display: flex;
    flex-direction: column;
    gap: 12px;
    --ub-new: var(--muted-foreground, #737373);
    --ub-reviewing: var(--chart-3, #d97706);
    --ub-settled: var(--chart-2, #16a34a);
  }
  .ub-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .ub-stats {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--muted-foreground, #737373);
  }
  .ub-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--secondary, #f4f4f5);
    color: var(--secondary-foreground, #18181b);
    font-size: 11.5px;
    font-weight: 500;
  }
  .ub-dot-new { color: var(--ub-new); }
  .ub-dot-reviewing { color: var(--ub-reviewing); }
  .ub-dot-settled { color: var(--ub-settled); }
  .ub-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    border-bottom: 1px solid var(--border, #e5e5e5);
    padding-bottom: 8px;
  }
  .ub-tab {
    appearance: none;
    border: 1px solid var(--border, #e5e5e5);
    background: var(--card, #ffffff);
    color: var(--card-foreground, #171717);
    border-radius: var(--radius, 8px);
    padding: 5px 11px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.12s ease, border-color 0.12s ease;
  }
  .ub-tab:hover {
    background: var(--accent, #f4f4f5);
    color: var(--accent-foreground, #18181b);
  }
  .ub-tab.active {
    background: var(--primary, #171717);
    color: var(--primary-foreground, #ffffff);
    border-color: var(--primary, #171717);
  }
  .ub-search {
    width: 100%;
    padding: 7px 10px;
    border: 1px solid var(--input, #e5e5e5);
    border-radius: var(--radius, 8px);
    background: var(--background, #ffffff);
    color: var(--foreground, #171717);
    font-family: inherit;
    font-size: 12.5px;
    outline: none;
  }
  .ub-search:focus {
    border-color: var(--ring, #171717);
  }
  .ub-card {
    background: var(--card, #fafafa);
    color: var(--card-foreground, #171717);
    border: 1px solid var(--border, #e5e5e5);
    border-radius: var(--radius, 8px);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .ub-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  .ub-card-title {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
  .ub-card-meta {
    font-size: 12px;
    color: var(--muted-foreground, #737373);
    margin-top: 2px;
  }
  .ub-quote {
    margin: 0;
    padding: 6px 10px;
    border-left: 3px solid var(--border, #d4d4d8);
    background: var(--muted, #f4f4f5);
    color: var(--foreground, #171717);
    border-radius: 0 4px 4px 0;
    font-size: 12.5px;
  }
  .ub-row {
    font-size: 12.5px;
  }
  .ub-label {
    font-weight: 600;
    color: var(--muted-foreground, #737373);
    margin-right: 4px;
  }
  .ub-code {
    font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--muted, #f4f4f5);
    color: var(--foreground, #171717);
    word-break: break-word;
  }
  .ub-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 2px;
  }
  .ub-btn {
    appearance: none;
    border: 1px solid var(--border, #e5e5e5);
    background: var(--secondary, #f4f4f5);
    color: var(--secondary-foreground, #18181b);
    border-radius: var(--radius, 6px);
    padding: 5px 10px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
  }
  .ub-btn:hover {
    background: var(--accent, #e4e4e7);
    color: var(--accent-foreground, #18181b);
  }
  .ub-btn.primary {
    background: var(--primary, #171717);
    color: var(--primary-foreground, #ffffff);
    border-color: var(--primary, #171717);
  }
  .ub-groups {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .ub-domain-title {
    font-size: 11.5px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--muted-foreground, #737373);
    margin: 0 0 6px 0;
  }
  .ub-term-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .ub-chip {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border: 1px solid var(--border, #e5e5e5);
    border-radius: var(--radius, 8px);
    background: var(--card, #ffffff);
    color: var(--card-foreground, #171717);
    font-size: 12.5px;
    cursor: pointer;
    font-family: inherit;
    text-align: left;
  }
  .ub-chip:hover {
    background: var(--accent, #f4f4f5);
    color: var(--accent-foreground, #18181b);
  }
  .ub-chip.selected {
    border-color: var(--primary, #171717);
    box-shadow: 0 0 0 1px var(--primary, #171717);
  }
  .ub-progress-track {
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: var(--muted, #e5e5e5);
    overflow: hidden;
  }
  .ub-progress-fill {
    height: 100%;
    background: var(--chart-2, #16a34a);
    border-radius: 999px;
    transition: width 0.2s ease;
  }
  .ub-empty {
    padding: 16px;
    border-radius: var(--radius, 8px);
    background: var(--muted, #f4f4f5);
    color: var(--muted-foreground, #737373);
    font-size: 12.5px;
  }
  .ub-toast {
    font-size: 11.5px;
    color: var(--muted-foreground, #737373);
    min-height: 16px;
  }
</style>
</head>
<body>
<div class="ub-root" id="app"></div>
<script>
const DATA = ${safeJson};
const MARK = { new: '○', reviewing: '◐', settled: '●' };
const state = { tab: 'terms', query: '', selected: null, toast: '' };

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') node.className = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v !== undefined && v !== null && v !== false) node.setAttribute(k, String(v));
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  return node;
}

function copyText(text, label) {
  const done = () => {
    state.toast = 'Copied: ' + label;
    render();
    setTimeout(() => { state.toast = ''; render(); }, 2200);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch {}
  document.body.removeChild(ta);
  done();
}

function filterTerms(terms, query) {
  const words = query.toLowerCase().trim().split(/\\s+/).filter(Boolean);
  if (words.length === 0) return terms;
  return terms.filter((t) => {
    const hay = (t.term + ' ' + t.domain + ' ' + t.symptom + ' ' + t.keyword).toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

function renderTermCard(term) {
  const metaParts = [MARK[term.status] + ' ' + term.status, term.domain, term.project || (term.scope === 'project' ? 'this project' : 'global')].filter(Boolean);
  return el('div', { className: 'ub-card' },
    el('div', { className: 'ub-card-head' },
      el('div', null,
        el('h3', { className: 'ub-card-title' }, term.term),
        el('div', { className: 'ub-card-meta' }, metaParts.join(' · '))
      ),
      el('button', { className: 'ub-btn', onClick: () => { state.selected = null; render(); } }, 'Close')
    ),
    term.symptom ? el('blockquote', { className: 'ub-quote' }, term.symptom) : null,
    term.built ? el('div', { className: 'ub-row' }, el('span', { className: 'ub-label' }, 'Built:'), term.built) : null,
    term.keyword ? el('div', { className: 'ub-row' }, el('span', { className: 'ub-label' }, 'Next time:'), el('code', { className: 'ub-code' }, term.keyword)) : null,
    term.anchor ? el('div', { className: 'ub-row' }, el('span', { className: 'ub-label' }, 'Code:'), el('code', { className: 'ub-code' }, term.anchor)) : null,
    el('div', { className: 'ub-actions' },
      el('button', { className: 'ub-btn primary', onClick: () => copyText(term.keyword || term.term, 'keyword') }, 'Copy keyword'),
      el('button', { className: 'ub-btn', onClick: () => copyText('go deeper on ' + term.term, '"go deeper on ' + term.term + '"') }, 'Copy "go deeper"')
    )
  );
}

function renderTermsTab() {
  const matches = filterTerms(DATA.terms, state.query);
  const open = state.selected ? DATA.terms.find((t) => t.term.toLowerCase() === state.selected.toLowerCase()) : null;
  const groups = new Map();
  for (const t of matches) {
    const d = t.domain || 'Other';
    if (!groups.has(d)) groups.set(d, []);
    groups.get(d).push(t);
  }

  const children = [];
  if (DATA.terms.length > 0) {
    const input = el('input', {
      className: 'ub-search',
      type: 'search',
      placeholder: 'Filter by term, domain, symptom, or keyword...',
      value: state.query,
      onInput: (ev) => {
        state.query = ev.target.value;
        const pos = ev.target.selectionStart;
        render();
        const next = document.querySelector('.ub-search');
        if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch {} }
      }
    });
    children.push(input);
  }

  if (open) children.push(renderTermCard(open));

  if (DATA.terms.length === 0) {
    children.push(el('div', { className: 'ub-empty' },
      'No terms saved yet. Build normally, then run ',
      el('code', { className: 'ub-code' }, '/glossary'),
      ' to capture the domain vocabulary from this session.'
    ));
  } else if (matches.length === 0) {
    children.push(el('div', { className: 'ub-empty' }, 'No term matches "' + state.query + '".'));
  } else {
    const groupNodes = [];
    for (const [domain, list] of groups.entries()) {
      groupNodes.push(
        el('div', null,
          el('h4', { className: 'ub-domain-title' }, domain + ' (' + list.length + ')'),
          el('div', { className: 'ub-term-grid' },
            list.map((t) =>
              el('button', {
                className: 'ub-chip' + (open && open.term === t.term ? ' selected' : ''),
                onClick: () => {
                  state.selected = (open && open.term === t.term) ? null : t.term;
                  render();
                }
              },
                el('span', { className: 'ub-dot-' + t.status }, MARK[t.status]),
                el('span', null, t.term)
              )
            )
          )
        )
      );
    }
    children.push(el('div', { className: 'ub-groups' }, groupNodes));
  }
  return el('div', { className: 'ub-root' }, children);
}

function renderRadarTab() {
  const open = state.selected ? DATA.radar.find((r) => r.term.toLowerCase() === state.selected.toLowerCase()) : null;
  const children = [
    el('div', { className: 'ub-stats' }, 'Next bottlenecks flagged by Radar that are not in your glossary yet.')
  ];
  if (open) {
    children.push(el('div', { className: 'ub-card' },
      el('div', { className: 'ub-card-head' },
        el('div', null,
          el('h3', { className: 'ub-card-title' }, open.term),
          el('div', { className: 'ub-card-meta' }, 'Flagged on ' + open.date + ' · Not unlocked yet')
        ),
        el('button', { className: 'ub-btn', onClick: () => { state.selected = null; render(); } }, 'Close')
      ),
      el('div', { className: 'ub-actions' },
        el('button', { className: 'ub-btn primary', onClick: () => copyText('go deeper on ' + open.term, '"go deeper on ' + open.term + '"') }, 'Copy "go deeper"')
      )
    ));
  }
  if (DATA.radar.length === 0) {
    children.push(el('div', { className: 'ub-empty' }, 'Nothing waiting in Radar backlog.'));
  } else {
    children.push(el('div', { className: 'ub-term-grid' },
      DATA.radar.map((r) =>
        el('button', {
          className: 'ub-chip' + (open && open.term === r.term ? ' selected' : ''),
          onClick: () => { state.selected = (open && open.term === r.term) ? null : r.term; render(); }
        }, r.term)
      )
    ));
  }
  return el('div', { className: 'ub-root' }, children);
}

function renderReviewTab() {
  const total = DATA.terms.length;
  const settled = DATA.counts.settled;
  const pct = total > 0 ? Math.round((settled / total) * 100) : 0;
  const children = [
    el('div', { className: 'ub-card' },
      el('div', { className: 'ub-header' },
        el('strong', null, settled + ' of ' + total + ' settled (' + pct + '%)'),
        el('span', { className: 'ub-stats' }, 'Typed unprompted in 2+ prompts')
      ),
      el('div', { className: 'ub-progress-track' },
        el('div', { className: 'ub-progress-fill', style: 'width:' + pct + '%' })
      ),
      el('div', { className: 'ub-actions' },
        DATA.due.length > 0
          ? el('button', { className: 'ub-btn primary', onClick: () => copyText('/unblur-quiz', '/unblur-quiz') }, 'Copy /unblur-quiz (' + Math.min(3, DATA.due.length) + ' of ' + DATA.due.length + ' due)')
          : null,
        el('button', { className: 'ub-btn', onClick: () => copyText('/glossary', '/glossary') }, 'Copy /glossary')
      )
    )
  ];

  if (DATA.due.length === 0) {
    children.push(el('div', { className: 'ub-empty' }, 'Nothing due right now. Quizzed terms return after 1, 3, 7, 14, then 30 days.'));
  } else {
    children.push(
      el('div', null,
        el('h4', { className: 'ub-domain-title' }, 'Due for Review (' + DATA.due.length + ')'),
        el('div', { className: 'ub-term-grid' },
          DATA.due.map((t) =>
            el('button', {
              className: 'ub-chip',
              onClick: () => { state.tab = 'terms'; state.selected = t.term; render(); }
            },
              el('span', { className: 'ub-dot-' + t.status }, MARK[t.status]),
              el('span', null, t.term)
            )
          )
        )
      )
    );
  }
  return el('div', { className: 'ub-root' }, children);
}

function render() {
  const root = document.getElementById('app');
  root.innerHTML = '';
  const tabs = [
    ['terms', 'Terms ' + DATA.terms.length],
    ['radar', 'Radar ' + DATA.radar.length],
    ['review', 'Review ' + DATA.due.length],
  ];

  root.appendChild(
    el('div', { className: 'ub-header' },
      el('div', { className: 'ub-stats' },
        el('span', { className: 'ub-pill' }, el('span', { className: 'ub-dot-new' }, '○'), DATA.counts.new + ' new'),
        el('span', { className: 'ub-pill' }, el('span', { className: 'ub-dot-reviewing' }, '◐'), DATA.counts.reviewing + ' reviewing'),
        el('span', { className: 'ub-pill' }, el('span', { className: 'ub-dot-settled' }, '●'), DATA.counts.settled + ' settled')
      ),
      el('div', { className: 'ub-stats' }, 'project ' + DATA.projectCount + ' · global ' + DATA.globalCount)
    )
  );

  root.appendChild(
    el('div', { className: 'ub-tabs' },
      tabs.map(([id, label]) =>
        el('button', {
          className: 'ub-tab' + (state.tab === id ? ' active' : ''),
          onClick: () => { state.tab = id; state.selected = null; render(); }
        }, label)
      )
    )
  );

  if (state.tab === 'terms') root.appendChild(renderTermsTab());
  else if (state.tab === 'radar') root.appendChild(renderRadarTab());
  else root.appendChild(renderReviewTab());

  if (state.toast) {
    root.appendChild(el('div', { className: 'ub-toast' }, state.toast));
  }
}

render();
</script>
</body>
</html>
`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const snap = buildSnapshot(opts);

  if (opts.markdown || !opts.outDir) {
    process.stdout.write(renderMarkdown(snap) + '\n');
    return;
  }

  mkdirSync(opts.outDir, { recursive: true });
  const html = renderHtml(snap);
  const hash = createHash('sha256')
    .update(html + ':' + Date.now())
    .digest('hex')
    .slice(0, 8);
  const file = `unblur-panel-${hash}.html`;
  writeFileSync(join(opts.outDir, file), html, 'utf8');

  process.stdout.write(
    JSON.stringify({
      file,
      summary: `${snap.terms.length} terms (○ ${snap.counts.new} new · ◐ ${snap.counts.reviewing} reviewing · ● ${snap.counts.settled} settled), ${snap.due.length} due, ${snap.radar.length} radar`,
    }) + '\n'
  );
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main();
}
