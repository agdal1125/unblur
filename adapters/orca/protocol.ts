export type Level = 'lite' | 'full' | 'deep' | 'off'

export type TermStatus = 'new' | 'reviewing' | 'settled'

export type ReviewKind = 'quiz-pass' | 'quiz-fail' | 'used' | 'radar'

export type Term = {
  domain: string
  term: string
  symptom: string
  built: string
  keyword: string
  anchor: string
  project: string
}

export type EnrichedTerm = Term & {
  scope: 'project' | 'global'
  status: TermStatus
  due: boolean
}

export type ReviewEvent = {
  date: string
  term: string
  kind: ReviewKind
}

export type RadarItem = {
  term: string
  date: string
}

export type StatusCounts = {
  new: number
  reviewing: number
  settled: number
}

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
  due: EnrichedTerm[]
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
