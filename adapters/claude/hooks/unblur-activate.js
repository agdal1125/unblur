#!/usr/bin/env node
/**
 * Claude Code SessionStart hook for unblur.
 * Injects the Tier 1 rule body (rules/AGENTS.md) plus the term names already in the
 * project's GLOSSARY.md, so the model never spends a tool call re-reading the ledger.
 * Fails open on any I/O error.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const MAX_KNOWN_TERMS = 80;

function knownTerms(projectDir) {
  let ledger;
  try {
    ledger = fs.readFileSync(path.join(projectDir, 'GLOSSARY.md'), 'utf8');
  } catch {
    return [];
  }
  const terms = [];
  for (const line of ledger.split('\n')) {
    // Ledger rows are `| Domain | **Term** | ...`; header, divider and template rows have no bold term.
    const m = line.match(/^\|[^|]*\|\s*\*\*([^*|]+)\*\*\s*\|/);
    if (m) terms.push(m[1].trim());
  }
  // shortcut: keeps only the newest 80 terms, raise the cap if ledgers outgrow it.
  return terms.slice(-MAX_KNOWN_TERMS);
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
    parts.push(`Terms already in GLOSSARY.md (no need to read the file to check): ${terms.join(', ')}.`);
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
