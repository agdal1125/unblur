import { existsSync, readFileSync, watch, type FSWatcher } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import type { Disposable, OrcaWorkerApi } from 'orca/worker'

import { buildLedgerState, statusBarLabel, toLevel } from './core'
import type { ActionResult, Level, UnblurSnapshot } from './protocol'

const STATUS_BAR_ID = 'unblur-status'
const PROJECT_LEDGER = 'GLOSSARY.md'

let cleanupFns: Array<() => void> = []

function readOrEmpty(filePath: string | null): string {
  if (!filePath) return ''
  try {
    return readFileSync(filePath, 'utf8')
  } catch {
    return ''
  }
}

function getGlobalDir(): string {
  const override = process.env.UNBLUR_GLOBAL_DIR?.trim()
  if (override) return override
  return join(homedir(), '.claude', 'unblur')
}

export default async function activate(orca: OrcaWorkerApi): Promise<void> {
  cleanupFns = []
  const disposables: Disposable[] = []
  let activeWorkspaceId: string | null = null
  let activeWorkspaceName: string | null = null
  let activeWorkspacePath: string | null = null
  let watchers: FSWatcher[] = []
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  const clearWatchers = () => {
    for (const watcher of watchers) {
      try {
        watcher.close()
      } catch {
        // Ignore close errors on already-closed watchers.
      }
    }
    watchers = []
  }

  async function resolveActiveWorkspace(): Promise<{
    id: string | null
    name: string | null
    path: string | null
    terminalIds: string[]
  }> {
    let context: {
      workspaceId?: string
      branch: string
      displayName: string
      terminals: { id: string; title?: string }[]
    } | null = null
    try {
      context = await orca.host.call('workspace.readContext')
    } catch {
      context = null
    }

    if (!context) {
      return { id: null, name: null, path: null, terminalIds: [] }
    }

    let wsPath: string | null = null
    try {
      const { workspaces } = await orca.host.call('workspace.list')
      const matched =
        (context.workspaceId
          ? workspaces.find((ws) => ws.id === context.workspaceId)
          : undefined) ??
        workspaces.find(
          (ws) =>
            ws.name === context.displayName &&
            (ws.branch === context.branch || !context.branch)
        )
      wsPath = matched?.path ?? null
    } catch {
      wsPath = null
    }

    return {
      id: context.workspaceId ?? null,
      name: context.displayName || null,
      path: wsPath,
      terminalIds: context.terminals.map((t) => t.id),
    }
  }

  async function findActiveTerminal(): Promise<{
    terminalId: string | null
    title: string | null
  }> {
    try {
      const { agents } = await orca.host.call('agents.list')
      const withTerminal = agents.filter((a) => typeof a.terminalId === 'string' && a.terminalId)
      const preferred =
        withTerminal.find((a) => a.state === 'waiting' || a.state === 'done') ?? withTerminal[0]
      if (preferred?.terminalId) {
        return {
          terminalId: preferred.terminalId,
          title: preferred.title ?? preferred.agent ?? 'agent',
        }
      }
    } catch {
      // Fallback to workspace terminals below.
    }

    try {
      const ctx = await orca.host.call('workspace.readContext')
      const first = ctx?.terminals[0]
      if (first?.id) {
        return { terminalId: first.id, title: first.title ?? 'terminal' }
      }
    } catch {
      // No active workspace terminal.
    }
    return { terminalId: null, title: null }
  }

  async function readLevel(): Promise<Level> {
    try {
      const raw = await orca.settings.get('level')
      return toLevel(raw)
    } catch {
      return 'full'
    }
  }

  async function computeSnapshot(): Promise<UnblurSnapshot> {
    const ws = await resolveActiveWorkspace()
    activeWorkspaceId = ws.id
    activeWorkspaceName = ws.name
    activeWorkspacePath = ws.path

    const globalDir = getGlobalDir()
    const projectPath = ws.path ? join(ws.path, PROJECT_LEDGER) : null
    const globalPath = join(globalDir, PROJECT_LEDGER)
    const reviewPath = join(globalDir, 'review.tsv')
    const today = new Date().toISOString().slice(0, 10)

    const [level, target] = await Promise.all([readLevel(), findActiveTerminal()])
    const ledger = buildLedgerState(
      readOrEmpty(projectPath),
      readOrEmpty(globalPath),
      readOrEmpty(reviewPath),
      today
    )

    return {
      today,
      workspaceName: activeWorkspaceName,
      workspacePath: activeWorkspacePath,
      hasProjectLedger: projectPath ? existsSync(projectPath) : false,
      hasGlobalLedger: existsSync(globalPath),
      level,
      projectCount: ledger.projectCount,
      globalCount: ledger.globalCount,
      counts: ledger.counts,
      terms: ledger.terms,
      radar: ledger.radar,
      due: ledger.due,
      hasTerminalTarget: target.terminalId !== null,
      activeAgentTitle: target.title,
    }
  }

  async function syncAndBroadcast(): Promise<UnblurSnapshot> {
    const snapshot = await computeSnapshot()
    try {
      await orca.host.call('statusBar.update', {
        id: STATUS_BAR_ID,
        text: statusBarLabel(snapshot.level, snapshot.terms.length, snapshot.due.length),
        tone: snapshot.due.length > 0 ? 'accent' : 'neutral',
        tooltip: `${snapshot.terms.length} terms (○ ${snapshot.counts.new} · ◐ ${snapshot.counts.reviewing} · ● ${snapshot.counts.settled}), ${snapshot.due.length} due, ${snapshot.radar.length} radar`,
        visible: true,
      })
    } catch {
      // Status bar update is desktop-only; ignore when unavailable.
    }
    orca.panels.post('unblur.state', snapshot)
    return snapshot
  }

  function scheduleRefresh(): void {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      void syncAndBroadcast()
    }, 250)
  }

  function armWatchers(): void {
    clearWatchers()
    const targets = [getGlobalDir()]
    if (activeWorkspacePath) targets.push(activeWorkspacePath)
    for (const dir of targets) {
      if (!existsSync(dir)) continue
      try {
        const w = watch(dir, (_event, filename) => {
          if (!filename || /^(GLOSSARY\.md|review\.tsv)$/i.test(filename)) {
            scheduleRefresh()
          }
        })
        w.on('error', () => {
          // Ignore transient watcher errors.
        })
        watchers.push(w)
      } catch {
        // Watching is best-effort.
      }
    }
  }

  async function sendPrompt(text: string, enter = true): Promise<ActionResult> {
    const target = await findActiveTerminal()
    if (!target.terminalId) {
      return {
        ok: false,
        message: 'No active terminal attached — copy and paste into Orca chat:',
        fallbackText: text,
      }
    }
    try {
      const res = await orca.host.call('terminal.sendText', {
        terminalId: target.terminalId,
        text,
        enter,
      })
      if (res.accepted) {
        return {
          ok: true,
          message: `Sent to ${target.title ?? 'terminal'}: ${text}`,
        }
      }
      return {
        ok: false,
        message: 'Terminal did not accept input — copy and paste into Orca chat:',
        fallbackText: text,
      }
    } catch {
      return {
        ok: false,
        message: 'Could not reach terminal — copy and paste into Orca chat:',
        fallbackText: text,
      }
    }
  }

  async function openGlossaryFile(): Promise<ActionResult> {
    const ws = await resolveActiveWorkspace()
    if (!ws.id || !ws.path) {
      return { ok: false, message: 'Focus a workspace first to open its GLOSSARY.md.' }
    }
    if (!existsSync(join(ws.path, PROJECT_LEDGER))) {
      return {
        ok: false,
        message: 'No GLOSSARY.md in this workspace yet. Run /glossary after building.',
        fallbackText: '/glossary',
      }
    }
    try {
      await orca.host.call('editor.open', { workspaceId: ws.id, path: PROJECT_LEDGER })
      return { ok: true, message: 'Opened GLOSSARY.md in editor.' }
    } catch {
      return { ok: false, message: 'Could not open GLOSSARY.md in editor.' }
    }
  }

  disposables.push(
    orca.panels.handle('unblur.getState', async () => {
      const snap = await computeSnapshot()
      armWatchers()
      return snap
    }),

    orca.panels.handle('unblur.refresh', async () => {
      const snap = await syncAndBroadcast()
      armWatchers()
      return snap
    }),

    orca.panels.handle('unblur.setLevel', async (input) => {
      const nextLevel = toLevel(input?.level)
      await orca.settings.set('level', nextLevel)
      const snapshot = await syncAndBroadcast()
      if (input?.sendToChat) {
        const sent = await sendPrompt(`/unblur ${nextLevel}`, true)
        return { ...sent, snapshot }
      }
      return { ok: true, message: `Default level set to ${nextLevel}.`, snapshot }
    }),

    orca.panels.handle('unblur.sendPrompt', async (input) => {
      const text = typeof input?.text === 'string' ? input.text.trim() : ''
      if (!text) {
        return { ok: false, message: 'Nothing to send.' }
      }
      return sendPrompt(text, input?.enter ?? true)
    }),

    orca.panels.handle('unblur.openGlossary', async () => openGlossaryFile()),

    orca.commands.register('unblur.refresh', async () => {
      const snap = await syncAndBroadcast()
      armWatchers()
      return `Unblur refreshed: ${snap.terms.length} terms, ${snap.due.length} due, ${snap.radar.length} radar.`
    }),

    orca.commands.register('unblur.openGlossary', async () => {
      const res = await openGlossaryFile()
      if (!res.ok) {
        await orca.host.call('notifications.show', { title: 'Unblur', body: res.message }).catch(() => {})
      }
      return res.message
    }),

    orca.commands.register('unblur.runGlossary', async () => {
      const res = await sendPrompt('/glossary', true)
      if (!res.ok) {
        await orca.host
          .call('notifications.show', { title: 'Unblur', body: `${res.message} /glossary` })
          .catch(() => {})
      }
      return res.message
    }),

    orca.commands.register('unblur.runQuiz', async () => {
      const res = await sendPrompt('/unblur-quiz', true)
      if (!res.ok) {
        await orca.host
          .call('notifications.show', { title: 'Unblur', body: `${res.message} /unblur-quiz` })
          .catch(() => {})
      }
      return res.message
    }),

    orca.events.on('workspace.changed', async () => {
      await syncAndBroadcast()
      armWatchers()
    }),

    orca.events.on('agent.status.changed', async (payload) => {
      if (payload.state === 'done' || payload.state === 'waiting') {
        await syncAndBroadcast()
      }
    }),

    orca.settings.onDidChange(() => {
      void syncAndBroadcast()
    })
  )

  cleanupFns.push(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
    clearWatchers()
    for (const d of disposables) d.dispose()
  })

  await syncAndBroadcast()
  armWatchers()
}

export function deactivate(): void {
  for (const fn of cleanupFns) fn()
  cleanupFns = []
}
