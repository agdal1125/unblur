#!/usr/bin/env node
/**
 * Claude Code / Codex SessionStart hook for unblur.
 * Injects the Tier 1 rule body (rules/AGENTS.md) so Loops 1 & 2 work automatically
 * without manual CLAUDE.md copy-pasting. Fails open on any I/O error.
 */
'use strict';

const fs = require('fs');
const path = require('path');

function main() {
  const level = (process.env.UNBLUR_LEVEL || '').trim().toLowerCase();
  if (level === 'off') {
    process.exit(0);
  }

  const rulePath = path.join(__dirname, '..', '..', '..', 'rules', 'AGENTS.md');
  const raw = fs.readFileSync(rulePath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const body = raw.replace(/^---\n[\s\S]*?\n---\n*/, '').trim();

  if (!body) {
    process.exit(0);
  }

  const validLevels = new Set(['lite', 'full', 'deep']);
  const additionalContext = validLevels.has(level)
    ? `Active Unblur level: ${level}.\n\n${body}`
    : body;

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext,
      },
    }) + '\n'
  );
}

try {
  main();
} catch {
  // Fail open so hook issues never block a coding session.
  process.exit(0);
}
