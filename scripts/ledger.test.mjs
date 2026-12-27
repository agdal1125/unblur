import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import {
  buildLedgerState, filterTerms, knownContext, parseLedger, parseReview, studyPlan,
} from '../skills/unblur-panel/scripts/core.mjs';
import { renderHtml, renderMarkdown } from '../skills/unblur-panel/scripts/render-panel.mjs';

const header = '| Domain | Official Domain Term | Symptom | What We Built | Next-Time | Code Anchor |\n|---|---|---|---|---|---|\n';
const row = (name, domain = 'Motion') => `| ${domain} | **${name}** | 점프 \\| 이동 | solved | try | src/game.ts |\n`;
const day = '2026-12-14';
const state = (rows, events = '', global = '') =>
  buildLedgerState(header + rows, header + global, events, day);
const plan = s => studyPlan(s.terms, s.due, s.radar);

test('deduplicate inside and across tables, preserve escaped pipes and stop at unrelated content', () => {
  const s = state(row('Jump   Buffer') + row('jump   BUFFER') + '\n## Notes\n| Misc | unrelated |',
    '', row('JUMP BUFFER', 'Other') + row('Ease'));
  assert.equal(s.projectCount, 1);
  assert.equal(s.globalCount, 2);
  assert.deepEqual(s.terms.map(t => t.term), ['Jump Buffer', 'Ease']);
  assert.equal(s.terms[0].symptom, '점프 | 이동');
  assert.equal(s.terms[0].scope, 'project');
  assert.equal(filterTerms(s.terms, 'jump src/game 점프 new').length, 1);
});

test('rank by distinct reuse, not repeated use of one term, and compare within domain', () => {
  const s = state(row('A') + row('B') + row('C') + row('D', 'Light') + row('E', 'light'),
    ['A', 'A', 'A', 'D', 'E'].map(t => `${day}\t${t}\tused`).join('\n'));
  assert.deepEqual(plan(s).interests, [
    { domain: 'Light', saved: 2, reused: 2 },
    { domain: 'Motion', saved: 3, reused: 1 },
  ]);
  assert.match(plan(s).next.task, /Compare D with E/);
  assert.deepEqual(filterTerms(s.terms, 'is:used is:due').map(t => t.term), ['D', 'E']);
  assert.equal(filterTerms(s.terms, 'motion is:used').length, 1);
  assert.equal(s.terms[0].uses, 3);
  assert.equal(s.terms[0].lastUsed, day);
  assert.equal(s.terms[0].due, false);
});

test('due misses first, valid dates only, stable same-day order and no premature recall', () => {
  const s = state(row('A') + row('B') + row('C') + row('D'), [
    '2026-12-13\tB\tquiz-fail', '2026-12-01\tC\tquiz-pass',
    '2026-12-02\tB\tquiz-pass', '2026-12-15\tB\tquiz-pass',
    '2026-02-30\tA\tused', '2026-01-01\tA\tused\textra',
    '2026-12-13\tD\tquiz-fail', '2026-12-13\tD\tquiz-pass',
    '2026-12-11\tB\tradar', '2026-12-12\tF\tradar',
  ].join('\n'));
  assert.deepEqual(s.due.map(t => t.term), ['B', 'C', 'A']);
  assert.equal(s.terms[0].uses, 0);
  assert.equal(plan(s).next.reason, 'Missed last quiz');
  assert.deepEqual(s.radar.map(t => t.term), ['F']);
});

test('empty, sparse, optional radar and settled histories', () => {
  assert.deepEqual(plan(state('')), { interests: [], next: null });
  assert.deepEqual(plan(state(row('Solo'))).interests, []);
  const log = ['A','B','A','B'].map(t => `${day}\t${t}\tused`).join('\n');
  assert.match(plan(state(row('A') + row('B'), log)).next.reason, /Extension/);
  assert.equal(plan(state(row('A'), log + '\n' + day + '\tNext\tradar')).next.term, 'Next');
  assert.equal(plan(state(row('A'), day + '\tA\tquiz-pass')).next, null);
});

test('a saved term stays out of Known until two prompts used it', () => {
  const known = events => knownContext(parseLedger(header + row('Jump Buffer')),
    parseLedger(header + row('Coyote Time (코요테 타임)')), parseReview(events), day);
  const use = (term, date = day) => `${date}\t${term}\tused\n`;
  const coyote = 'Coyote Time (코요테 타임)';

  const saved = known('');
  assert.doesNotMatch(saved, /^Known/m);
  assert.match(saved, /^Learning\b.*: Coyote Time \(코요테 타임\), Jump Buffer\.$/m);
  assert.match(saved, /> \*\*Recall:\*\* /);

  assert.doesNotMatch(known(use(coyote) + `${day}\t${coyote}\tquiz-pass\n`), /^Known/m);
  assert.doesNotMatch(known(use(coyote) + use(coyote, '2026-12-15')), /^Known/m);

  const one = known(use(coyote) + use(coyote));
  assert.match(one, /^Known: Coyote Time \(코요테 타임\)\.$/m);
  assert.match(one, /^Learning\b.*: Jump Buffer\.$/m);

  assert.equal(known((use(coyote) + use('Jump Buffer')).repeat(2)),
    'Known: Coyote Time (코요테 타임), Jump Buffer.');
  assert.equal(knownContext([], [], [], day), '');
});

test('history logged under a second name counts for the saved term', () => {
  const s = state(row('Blinding (맹검)'), `${day}\tBlinding\tused\n${day}\t맹검\tused`);
  assert.equal(s.terms[0].status, 'settled');
});

test('the hook reads the ledger and review log from UNBLUR_GLOBAL_DIR', t => {
  const dir = mkdtempSync(join(tmpdir(), 'unblur-hook-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'GLOSSARY.md'), header + row('Zebra Term') + row('Yak Term'));
  writeFileSync(join(dir, 'review.tsv'), '2026-12-01\tYak Term\tused\n'.repeat(2));
  const hook = fileURLToPath(new URL('../adapters/claude/hooks/unblur-activate.js', import.meta.url));
  const out = execFileSync(process.execPath, [hook], {
    encoding: 'utf8',
    env: { ...process.env, UNBLUR_LEVEL: '', UNBLUR_GLOBAL_DIR: dir, CLAUDE_PROJECT_DIR: join(dir, 'none') },
  });
  const context = JSON.parse(out).hookSpecificOutput.additionalContext;
  assert.match(context, /^Known: Yak Term\.$/m);
  assert.match(context, /^Learning\b.*: Zebra Term\.$/m);
});

test('a term saved with a localized name leaves the radar list', () => {
  const s = state(row('Blinding (맹검)'), `${day}\tBlinding\tradar\n${day}\t맹검\tradar\n${day}\tNext\tradar`);
  assert.deepEqual(s.radar.map(t => t.term), ['Next']);
});

test('context and fallback stay bounded with 5,000 terms and 10,000 events', () => {
  const many = Array.from({ length: 5000 }, (_, i) => 'Term ' + i);
  const rows = many.map(t => row(t)).join('');
  const log = many.map(t => `${day}\t${t}\tused\n${day}\t${t}\tused`).join('\n');
  const s = state(rows, log);
  assert.equal(s.counts.settled, 5000);
  const uses = parseReview(log + `\n${day}\tProject\tused`.repeat(2));
  const names = knownContext(parseLedger(header + row('Project') + row('x'.repeat(500))), s.terms, uses, day);
  assert.ok(names.length <= 327);
  assert.ok(names.split(', ').length <= 24);
  assert.match(names, /Term 4999, Project\.$/);
  assert.ok(renderMarkdown({ ...s, plan: plan(s) }).length < 1500);
});

test('inline script escapes ledger markup, omits local paths and stores each card once', () => {
  const s = state(row('</script><script>oops()'));
  const html = renderHtml({ ...s, plan: plan(s), projectRoot: 'private-path' });
  assert.doesNotMatch(html, /private-path|<script>oops/);
  assert.equal(html.split('"symptom"').length, 2);
  new Script(html.split('<script>')[1].split('</script>')[0]);
});

test('quiz and advice CLI stay compact even in Orca chat', t => {
  const dir = mkdtempSync(join(tmpdir(), 'unblur-study-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'GLOSSARY.md'), header + ['A','B','C','D'].map(t => row(t)).join(''));
  const script = fileURLToPath(new URL('../skills/unblur-panel/scripts/render-panel.mjs', import.meta.url));
  const run = mode => execFileSync(process.execPath, [script, mode], {
    cwd: dir, encoding: 'utf8',
    env: { ...process.env, UNBLUR_GLOBAL_DIR: join(dir, 'empty'), ORCA_CHAT_SCRATCH_DIR: dir },
  });
  assert.equal(JSON.parse(run('--quiz')).queue.length, 3);
  assert.match(run('--study'), /Motion · 4 saved · 0 reused/);
  assert.match(run('--counts'), /unique 4/);
});
