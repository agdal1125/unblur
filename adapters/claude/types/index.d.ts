export type Level = 'lite' | 'full' | 'deep' | 'off'

export type Term = {
  domain: string
  term: string
  symptom: string
  built: string
  keyword: string
  anchor: string
  project: string
}

export type ReviewKind = 'quiz-pass' | 'quiz-fail' | 'used' | 'radar'

export type ReviewEvent = { date: string; term: string; kind: ReviewKind }

export type TermStatus = 'new' | 'reviewing' | 'settled'

export type Notes = { unblurred: string[]; radar: string[]; chars: number }

/**
 * Estimated input-token equivalents by price; `session` is every request's
 * total on the same scale, the share's base.
 */
export type Usage = {
  fixed: number
  notes: number
  skills: number
  session: number
}

export type Ledger = { project: Term[]; global: Term[]; events: ReviewEvent[] }

export type Tab = 'terms' | 'radar' | 'review' | 'usage'

declare module 'claude-code' {
  interface PluginState {
    unblur: {
      level: Level
      ledger: Ledger
      pending: string[]
      usage: Usage
      lifetime: Usage
      isHidden: boolean
      tab: Tab
      selected: string
      query: string
    }
  }
}
