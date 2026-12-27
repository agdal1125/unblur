#!/usr/bin/env node
/**
 * Claude Code SessionStart hook for unblur.
 * Injects the Tier 1 rule body (rules/AGENTS.md) plus the term names already in the
 * project's GLOSSARY.md and the global ledger (~/.claude/unblur/GLOSSARY.md), split by
 * the review log into known and learning, so the model never spends a tool call
 * re-reading a ledger.
 * Fails open on any I/O error.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

function readOr(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

async function main() {
  const level = (process.env.UNBLUR_LEVEL || '').trim().toLowerCase();
  if (level === 'off') return;

  const rulePath = path.join(__dirname, '..', '..', '..', 'rules', 'AGENTS.md');
  const raw = fs.readFileSync(rulePath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const body = raw.replace(/^---\n[\s\S]*?\n---\n*/, '').trim();
  if (!body) return;

  const parts = [];
  if (['lite', 'full', 'deep'].includes(level)) parts.push(`Active Unblur level: ${level}.`);
  parts.push(body);
  try {
    const { knownContext, parseLedger, parseReview } = await import('../../../skills/unblur-panel/scripts/core.mjs');
    const project = process.env.CLAUDE_PROJECT_DIR || process.cwd();
    const global = (process.env.UNBLUR_GLOBAL_DIR || '').trim() || path.join(os.homedir(), '.claude', 'unblur');
    const names = knownContext(
      ...[project, global].map(dir => parseLedger(readOr(path.join(dir, 'GLOSSARY.md')))),
      parseReview(readOr(path.join(global, 'review.tsv'))),
      new Date().toISOString().slice(0, 10)
    );
    if (names) parts.push(names);
  } catch {
    // A partial installation can still load the rule.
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

main().catch(() => {});
