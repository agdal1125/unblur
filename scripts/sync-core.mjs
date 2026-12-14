// Orca loads TypeScript directly. Standalone skill installs must work on Node 18.
import { readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const source = new URL('../adapters/orca/core.ts', import.meta.url)
const target = new URL('../skills/unblur-panel/scripts/core.mjs', import.meta.url)
const js = stripTypeScriptTypes(readFileSync(source, 'utf8').replaceAll('\r\n', '\n'))
  .replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim()
const output = '// Generated from adapters/orca/core.ts by node scripts/sync-core.mjs.\n' + js + '\n'
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== output) {
    throw new Error('Run node scripts/sync-core.mjs to refresh the standalone skill')
  }
} else writeFileSync(target, output)
