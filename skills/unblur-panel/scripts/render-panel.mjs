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

import { buildLedgerState, studyPlan, groupByDomain, filterTerms, termKey, MARK } from './core.mjs';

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
    } else if (arg === '--quiz' || arg === '--study' || arg === '--counts') {
      opts.mode = arg;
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

export function buildSnapshot({ cwd, home, today }) {
  const projectRoot = findProjectRoot(cwd);
  const projectPath = join(projectRoot, 'GLOSSARY.md');
  const globalDir = process.env.UNBLUR_GLOBAL_DIR?.trim() || join(home, '.claude', 'unblur');
  const globalPath = join(globalDir, 'GLOSSARY.md');
  const reviewPath = join(globalDir, 'review.tsv');

  const ledger = buildLedgerState(readOrEmpty(projectPath), readOrEmpty(globalPath), readOrEmpty(reviewPath), today);
  return {
    today, ...ledger,
    plan: studyPlan(ledger.terms, ledger.due, ledger.radar),
  };
}

export function renderStudy({ plan, terms }) {
  const lines = plan.interests.map(i => {
    const examples = terms.filter(t => termKey(t.domain) === termKey(i.domain)).slice(0, 2);
    return `${i.domain} · ${i.saved} saved · ${i.reused} reused · ${examples.map(t => t.term).join(', ')}`;
  });
  if (!lines.length && terms.length) lines.push('Save two terms in one domain to see interest areas.');
  if (plan.next) lines.push(`${plan.next.reason} · ${plan.next.task}`);
  else lines.push(terms.length ? 'Nothing due.' : 'Run /glossary after building.');
  return lines.join('\n');
}

export function renderMarkdown(snap) {
  const lines = [
    `### Unblur Glossary`,
    `○ ${snap.counts.new} new · ◐ ${snap.counts.reviewing} reviewing · ● ${snap.counts.settled} settled (${snap.terms.length} total · ${snap.due.length} due · ${snap.radar.length} radar)`,
    '',
  ];
  if (snap.terms.length === 0) {
    lines.push('No terms yet. Build normally, then run `/glossary` to save the terms this session named.');
  } else {
    lines.push(renderStudy(snap), '');
    const groups = groupByDomain(snap.terms.slice(0, 12));
    if (snap.terms.length > 12) lines.push('Showing 12 of ' + snap.terms.length);
    for (const [domain, list] of groups) {
      lines.push(`**${domain}**`);
      for (const t of list) {
        const kw = t.keyword ? ` — \`${t.keyword}\`` : '';
        lines.push(`- ${MARK[t.status]} **${t.term}**${kw}`);
      }
      lines.push('');
    }
  }
  if (snap.radar.length > 0) {
    lines.push(`**Radar Backlog (${snap.radar.length})**`);
    for (const r of snap.radar.slice(0, 5)) {
      lines.push(`- ${r.term} (${r.date})`);
    }
    lines.push('');
  }
  if (snap.due.length > 0) {
    lines.push(`**Due for Review (${snap.due.length})**: ${snap.due.slice(0, 3).map((t) => t.term).join(', ')} — run \`/unblur-quiz\`.`);
  }
  return lines.join('\n').trim();
}

export function renderHtml(snap) {
  // Keep a single copy of each card in the inline artifact.
  const { terms, radar, counts, plan, projectCount, globalCount } = snap;
  const indexes = new Map(terms.map((t, i) => [t.term, i]));
  const due = snap.due.map(t => indexes.get(t.term));
  const safeJson = JSON.stringify({ terms, radar, counts, plan, projectCount, globalCount, due }).replace(/</g, '\\u003c');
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
  .ub-root, button { overflow-wrap: anywhere; min-width: 0; }
  .ub-study { border-inline-start: 3px solid var(--chart-2, #178565); }
  .ub-area { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  button:focus-visible { outline: 2px solid var(--ring, #2563eb); outline-offset: 2px; }
</style>
</head>
<body>
<div class="ub-root" id="app"></div>
<script>
const DATA = ${safeJson};
DATA.due = DATA.due.map(i => DATA.terms[i]);
const MARK = ${JSON.stringify(MARK)};
const termKey = ${termKey};
const groupByDomain = ${groupByDomain};
const filterTerms = ${filterTerms};
const state = { tab: 'terms', limit: 40, query: '', selected: null, toast: '' };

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
  let copied = false;
  try { copied = document.execCommand('copy'); } catch {}
  document.body.removeChild(ta);
  if (copied) done();
  else {
    state.toast = 'Copy manually: ' + text;
    render();
  }
}

function more(items) {
  return items.length > state.limit ? el('button', {
    className: 'ub-btn',
    onClick: () => { state.limit += 40; render(); }
  }, 'Show more · ' + state.limit + ' of ' + items.length) : null;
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
    term.uses ? el('div', { className: 'ub-stats' }, 'Used in ' + term.uses + ' prompts · last ' + term.lastUsed) : null,
    term.lastQuiz ? el('div', { className: 'ub-stats' }, (term.missed ? 'Missed' : 'Passed') + ' · ' + term.lastQuiz) : null,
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
  const groups = groupByDomain(matches.slice(0, state.limit));
  const children = [];
  if (DATA.terms.length > 0) {
    const input = el('input', {
      className: 'ub-search',
      type: 'search',
      'aria-label': 'Search vocabulary',
      placeholder: 'Search terms, files, is:used or is:due',
      value: state.query,
      onInput: (ev) => {
        state.query = ev.target.value;
        state.selected = null;
        state.limit = 40;
        // Preserve focus and IME composition by keeping the input mounted.
        const parent = ev.target.parentNode;
        const updated = renderTermsTab();
        while (ev.target.nextSibling) ev.target.nextSibling.remove();
        parent.append(...Array.from(updated.children).slice(1));
      }
    });
    children.push(input);
    const filters = [['is:used', 'Used'], ['is:due', 'Due']];
    children.push(el('div', { className: 'ub-actions' }, filters.map(([key, label]) => {
      const active = state.query.split(' ').includes(key);
      return el('button', { className: 'ub-btn' + (active ? ' primary' : ''),
        'aria-pressed': String(active), onClick: () => {
          const search = document.querySelector('.ub-search');
          search.value = active ? state.query.split(' ').filter(w => w !== key).join(' ')
            : (state.query + ' ' + key).trim();
          search.dispatchEvent(new Event('input'));
        }
      }, label);
    })));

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
    for (const [domain, list] of groups) {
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
    children.push(el('div', { className: 'ub-groups' }, groupNodes), more(matches));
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
      DATA.radar.slice(0, state.limit).map((r) =>
        el('button', {
          className: 'ub-chip' + (open && open.term === r.term ? ' selected' : ''),
          onClick: () => { state.selected = (open && open.term === r.term) ? null : r.term; render(); }
        }, r.term)
      )
    ), more(DATA.radar));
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

  const { interests, next } = DATA.plan;
  if (interests.length) {
    children.unshift(el('section', { className: 'ub-card' },
      el('strong', null, 'Interest areas'),
      interests.map(i => el('button', {
        className: 'ub-btn ub-area',
        onClick: () => { state.query = i.domain; state.selected = null; state.tab = 'terms'; render(); }
      }, el('strong', null, i.domain), i.saved + ' saved · ' + i.reused + ' reused'))
    ));
  } else if (total) {
    children.unshift(el('div', { className: 'ub-stats' }, 'Save two terms in one domain to see interest areas.'));
  }
  if (next) {
    children.unshift(el('section', { className: 'ub-card ub-study' },
      el('strong', null, 'Study next · ' + next.reason),
      el('div', null, next.task),
      el('div', { className: 'ub-actions' },
        el('button', { className: 'ub-btn primary', onClick: () => copyText(next.task, 'question') }, 'Copy question'),
        el('button', { className: 'ub-btn', onClick: () => {
          state.tab = DATA.terms.some(t => t.term === next.term) ? 'terms' : 'radar';
          state.selected = next.term; state.query = ''; render();
        } }, 'View ' + next.term))
    ));
  }
  if (DATA.due.length === 0) {
    children.push(el('div', { className: 'ub-empty' }, 'Nothing due right now. Quizzed terms return after 1, 3, 7, 14, then 30 days.'));
  } else {
    children.push(
      el('div', null,
        el('h4', { className: 'ub-domain-title' }, 'Due for Review (' + DATA.due.length + ')'),
        el('div', { className: 'ub-term-grid' },
          DATA.due.slice(0, state.limit).map((t) =>
            el('button', {
              className: 'ub-chip',
              onClick: () => { state.tab = 'terms'; state.query = ''; state.selected = t.term; render(); }
            },
              el('span', { className: 'ub-dot-' + t.status }, MARK[t.status]),
              el('span', null, t.term)
            )
          )
        )
      )
    );
  }
  children.push(more(DATA.due));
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
          'aria-pressed': String(state.tab === id),
          onClick: () => { state.limit = 40; state.tab = id; state.selected = null; render(); }
        }, label)
      )
    )
  );

  if (state.tab === 'terms') root.appendChild(renderTermsTab());
  else if (state.tab === 'radar') root.appendChild(renderRadarTab());
  else root.appendChild(renderReviewTab());

  if (state.toast) {
    root.appendChild(el('div', { role: 'status', className: 'ub-toast' }, state.toast));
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

  if (opts.mode === '--quiz') {
    const queue = snap.due.slice(0, 3).map(({ term, domain, symptom, built, anchor, project, scope }) =>
      ({ term, domain, symptom, built, anchor, project, scope }));
    console.log(JSON.stringify({ total: snap.terms.length, queue }));
    return;
  }
  if (opts.mode === '--study') return console.log(renderStudy(snap));
  if (opts.mode === '--counts') return console.log(`project ${snap.projectCount} · global ${snap.globalCount} · unique ${snap.terms.length} · due ${snap.due.length}`);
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
