#!/usr/bin/env node
/**
 * Claude Code SessionStart hook for unblur.
 * Injects the Tier 1 rule body (rules/AGENTS.md) plus the term names already in the
 * project's GLOSSARY.md and the global ledger (~/.claude/unblur/GLOSSARY.md), so the
 * model never spends a tool call re-reading a ledger.
 * Fails open on any I/O error.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const MAX_KNOWN_TERMS = 80;

function termsIn(ledgerPath) {
  let ledger;
  try {
    ledger = fs.readFileSync(ledgerPath, 'utf8');
  } catch {
    return [];
  }
  const terms = [];
  for (const line of ledger.split('\n')) {
    // Ledger rows are `| Domain | **Term** | ...`; header, divider and template rows have no bold term.
    const m = line.match(/^\|[^|]*\|\s*\*\*([^*|]+)\*\*\s*\|/);
    if (m) terms.push(m[1].trim());
  }
  return terms;
}

function knownTerms(projectDir) {
  const seen = new Map();
  const ledgers = [
    path.join(os.homedir(), '.claude', 'unblur', 'GLOSSARY.md'),
    path.join(projectDir, 'GLOSSARY.md'),
  ];
  for (const term of ledgers.flatMap(termsIn)) {
    // Re-inserting moves a project term after the global ones, so the cap keeps it.
    seen.delete(term.toLowerCase());
    seen.set(term.toLowerCase(), term);
  }
  // shortcut: keeps only the newest 80 terms, raise the cap if ledgers outgrow it.
  return [...seen.values()].slice(-MAX_KNOWN_TERMS);
}

function main() {
  const level = (process.env.UNBLUR_LEVEL || '').trim().toLowerCase();
  if (level === 'off') return;

  const rulePath = path.join(__dirname, '..', '..', '..', 'rules', 'AGENTS.md');
  const raw = fs.readFileSync(rulePath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const body = raw.replace(/^---\n[\s\S]*?\n---\n*/, '').trim();
  if (!body) return;

  const parts = [];
  if (['lite', 'full', 'deep'].includes(level)) parts.push(`Active Unblur level: ${level}.`);
  parts.push(body);
  const terms = knownTerms(process.env.CLAUDE_PROJECT_DIR || process.cwd());
  if (terms.length > 0) {
    parts.push(`Terms already in GLOSSARY.md or the global ledger (no need to read the files to check): ${terms.join(', ')}.`);
  }

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext: parts.join('\n\n'),
      },
    }) + '\n'
  );
}

try {
  main();
} catch {
  // Fail open so hook issues never block a coding session.
}
