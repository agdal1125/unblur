import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import {
  afterEach,
  assert,
  mockHost,
  mount,
  mountWorker,
  test,
  type TestPanel,
} from 'orca/testing'

import { buildLedgerState, filterTerms, groupByDomain, statusBarLabel } from './core'
import * as panelModule from './panel'
import type { UnblurSnapshot } from './protocol'
import * as workerModule from './worker'

const PROJECT_LEDGER = `# Domain Vocabulary Ledger

| Domain | Official Domain Term | Symptom / What You Asked | What We Actually Built | Next-Time Prompt Keyword | Code Anchor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Game Feel | **Coyote Time** | "Jump eaten at ledge" | 100ms grace period | "Add 100ms coyote time" | \`src/jump.ts\` |
`

const GLOBAL_LEDGER = `| Domain | Official Domain Term | Symptom / What You Asked | What We Actually Built | Next-Time Prompt Keyword | Code Anchor | Project |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Game Feel | **coyote time** | dup | dup | dup | | arcade |
| Cinematography | **Veiling Glare** | "sun glare" | haze keywords | "veiling glare" | | (no project) |
`

const REVIEW_TSV = [
  '2026-12-09\tCoyote Time\tused',
  '2026-12-10\tCoyote Time\tused',
  '2026-12-11\tCatchlight\tradar',
].join('\n')

let panel: TestPanel | undefined
const tempDirs: string[] = []
const prevGlobalDir = process.env.UNBLUR_GLOBAL_DIR

afterEach(() => {
  panel?.unmount()
  panel = undefined
  if (prevGlobalDir === undefined) delete process.env.UNBLUR_GLOBAL_DIR
  else process.env.UNBLUR_GLOBAL_DIR = prevGlobalDir
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) rmSync(dir, { recursive: true, force: true })
  }
})

function makeFixtures() {
  const root = mkdtempSync(join(tmpdir(), 'unblur-orca-'))
  tempDirs.push(root)
  const wsDir = join(root, 'workspace')
  const globalDir = join(root, 'global')
  mkdirSync(wsDir, { recursive: true })
  mkdirSync(globalDir, { recursive: true })
  writeFileSync(join(wsDir, 'GLOSSARY.md'), PROJECT_LEDGER, 'utf8')
  writeFileSync(join(globalDir, 'GLOSSARY.md'), GLOBAL_LEDGER, 'utf8')
  writeFileSync(join(globalDir, 'review.tsv'), REVIEW_TSV, 'utf8')
  return { wsDir, globalDir }
}

test('core merges project and global ledgers, computes status, radar backlog, and filter', () => {
  const state = buildLedgerState(PROJECT_LEDGER, GLOBAL_LEDGER, REVIEW_TSV, '2026-12-13')
  assert.equal(state.terms.length, 2)
  assert.deepEqual(state.counts, { new: 1, reviewing: 0, settled: 1 })
  assert.equal(state.due.length, 1)
  assert.equal(state.due[0]?.term, 'Veiling Glare')
  assert.deepEqual(state.radar, [{ term: 'Catchlight', date: '2026-12-11' }])
  assert.equal(filterTerms(state.terms, 'cinema glare').length, 1)
  assert.equal(groupByDomain(state.terms).length, 2)
  assert.equal(statusBarLabel('full', 2, 1), 'unblur full · 2 terms · 1 due')
})

test('worker reads workspace + global ledgers, updates status bar, and dispatches prompts', async () => {
  const { wsDir, globalDir } = makeFixtures()
  process.env.UNBLUR_GLOBAL_DIR = globalDir

  const host = mockHost({
    results: {
      'workspace.readContext': {
        workspaceId: 'ws-1',
        branch: 'main',
        displayName: 'demo',
        terminals: [{ id: 'term-1', title: 'Claude' }],
      },
      'workspace.list': {
        workspaces: [
          {
            id: 'ws-1',
            kind: 'worktree',
            name: 'demo',
            path: wsDir,
            branch: 'main',
            hostId: 'local',
          },
        ],
        truncated: false,
      },
      'agents.list': {
        agents: [
          {
            terminalId: 'term-1',
            title: 'Claude',
            agent: 'claude',
            state: 'waiting',
            stateStartedAt: 0,
          },
        ],
      },
      'statusBar.update': { ok: true },
      'terminal.sendText': { accepted: true },
      'editor.open': { opened: true },
    },
    settings: { level: 'full' },
  })

  const worker = await mountWorker(workerModule, { host })
  const state = await worker.request('unblur.getState')
  assert.equal(state.terms.length, 2)
  assert.equal(state.dueCount, 1)
  assert.equal(state.radar.length, 1)
  assert.ok(host.callsOf('statusBar.update').length >= 1)

  const sent = await worker.request('unblur.sendPrompt', { text: '/glossary', enter: true })
  assert.equal(sent.ok, true)
  assert.equal(host.callsOf('terminal.sendText').length, 1)

  const opened = await worker.request('unblur.openGlossary')
  assert.equal(opened.ok, true)
  assert.equal(host.callsOf('editor.open').length, 1)

  assert.deepEqual(worker.refusals, [])
  await worker.deactivate()
})

test('worker returns copyable fallback when no terminal is attached', async () => {
  const { wsDir, globalDir } = makeFixtures()
  process.env.UNBLUR_GLOBAL_DIR = globalDir

  const host = mockHost({
    results: {
      'workspace.readContext': {
        workspaceId: 'ws-1',
        branch: 'main',
        displayName: 'demo',
        terminals: [],
      },
      'workspace.list': {
        workspaces: [
          {
            id: 'ws-1',
            kind: 'worktree',
            name: 'demo',
            path: wsDir,
            branch: 'main',
            hostId: 'local',
          },
        ],
        truncated: false,
      },
      'agents.list': { agents: [{ terminalId: 'other-workspace', title: 'Other', agent: 'claude', state: 'waiting', stateStartedAt: 0 }] },
      'statusBar.update': { ok: true },
    },
  })

  const worker = await mountWorker(workerModule, { host })
  const res = await worker.request('unblur.sendPrompt', { text: '/unblur-quiz', enter: true })
  assert.equal(res.ok, false)
  assert.equal(res.fallbackText, '/unblur-quiz')
  assert.deepEqual(worker.refusals, [])
  await worker.deactivate()
})

test('panel renders terms, opens detail card, switches tabs, and triggers actions', async () => {
  const ledger = buildLedgerState(PROJECT_LEDGER, GLOBAL_LEDGER, REVIEW_TSV, '2026-12-13')
  const snap: UnblurSnapshot = {
    today: '2026-12-13',
    workspaceName: 'demo',
    workspacePath: '/demo',
    hasProjectLedger: true,
    hasGlobalLedger: true,
    level: 'full',
    ...ledger,
    dueCount: ledger.due.length,
    hasTerminalTarget: true,
    activeAgentTitle: 'Claude',
  }

  const sentPrompts: string[] = []
  const host = mockHost({
    requests: {
      'unblur.getState': () => snap,
      'unblur.refresh': () => snap,
      'unblur.sendPrompt': (input) => {
        const text = (input as { text: string }).text
        sentPrompts.push(text)
        return { ok: true, message: `Sent: ${text}` }
      },
    },
  })

  panel = await mount(panelModule, { host })
  assert.deepEqual(panel.errors, [])
  assert.deepEqual(panel.warnings, [])
  assert.deepEqual(panel.refusals, [])

  assert.ok(panel.find({ text: /Coyote Time/ }))
  assert.ok(panel.find({ text: /Veiling Glare/ }))

  // Click term to open its detail card, then press Use keyword
  await panel.press({ testId: 'term-Coyote Time' })
  assert.ok(panel.find({ testId: 'use-keyword' }))
  await panel.press({ testId: 'use-keyword' })
  assert.deepEqual(sentPrompts, ['Add 100ms coyote time'])

  // Switch to Radar tab and check backlog item
  await panel.select({ label: 'Unblur sections' }, 'radar')
  assert.ok(panel.find({ testId: 'radar-Catchlight' }))
  await panel.press({ testId: 'radar-Catchlight' })
  await panel.press({ testId: 'radar-deeper' })
  assert.deepEqual(sentPrompts, ['Add 100ms coyote time', 'go deeper on Catchlight'])

  // Switch to Review tab and press Quiz button
  await panel.select({ label: 'Unblur sections' }, 'review')
  assert.ok(panel.find({ text: /First recall/ }))
  await panel.press({ testId: 'study-next' })
  await panel.press({ testId: 'quiz-due' })
  assert.deepEqual(sentPrompts, [
    'Add 100ms coyote time',
    'go deeper on Catchlight',
    'Explain how Veiling Glare works. Give one example.',
    '/unblur-quiz',
  ])

  assert.deepEqual(panel.errors, [])
  assert.deepEqual(panel.warnings, [])
  assert.deepEqual(panel.refusals, [])
})
