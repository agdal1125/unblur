import type { Level, StatusCounts, EnrichedTerm, RadarItem } from './core'
export type { Level, StatusCounts, EnrichedTerm, RadarItem, Term, TermStatus, ReviewEvent, ReviewKind } from './core'

export type ActiveAgent = {
  terminalId: string | null
  title: string | null
  agent: string | null
  state: 'working' | 'blocked' | 'waiting' | 'done'
}

export type UnblurSnapshot = {
  today: string
  workspaceName: string | null
  workspacePath: string | null
  hasProjectLedger: boolean
  hasGlobalLedger: boolean
  level: Level
  projectCount: number
  globalCount: number
  counts: StatusCounts
  terms: EnrichedTerm[]
  radar: RadarItem[]
  dueCount: number
  hasTerminalTarget: boolean
  activeAgentTitle: string | null
}

export type ActionResult = {
  ok: boolean
  message: string
  fallbackText?: string
  snapshot?: UnblurSnapshot
}

declare module 'orca' {
  interface PluginRequests {
    'unblur.getState': { output: UnblurSnapshot }
    'unblur.refresh': { output: UnblurSnapshot }
    'unblur.setLevel': {
      input: { level: Level; sendToChat?: boolean }
      output: ActionResult
    }
    'unblur.sendPrompt': {
      input: { text: string; enter?: boolean }
      output: ActionResult
    }
    'unblur.openGlossary': { output: ActionResult }
  }

  interface PluginPanelEvents {
    'unblur.state': UnblurSnapshot
  }
}
