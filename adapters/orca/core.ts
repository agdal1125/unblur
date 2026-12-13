import type {
  EnrichedTerm,
  Level,
  RadarItem,
  ReviewEvent,
  ReviewKind,
  StatusCounts,
  Term,
  TermStatus,
} from './protocol'

export const LEVELS: readonly Level[] = ['lite', 'full', 'deep', 'off']

export const MARK: Record<TermStatus, string> = {
  new: '○',
  reviewing: '◐',
  settled: '●',
}

const REVIEW_KINDS: readonly ReviewKind[] = ['quiz-pass', 'quiz-fail', 'used', 'radar']
const LEITNER_DAYS = [1, 3, 7, 14, 30]
const DAY_MS = 86_400_000
const SEARCH_URL = 'https://www.google.com/search?q='

export const toLevel = (value: unknown): Level => {
  if (typeof value === 'string') {
    const word = value.trim().toLowerCase()
    const match = LEVELS.find((level) => level === word)
    if (match) return match
  }
  return 'full'
}

export const termKey = (term: string): string => term.replace(/\*\*/g, '').trim().toLowerCase()

const splitCells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim())

export const parseLedger = (markdown: string): Term[] => {
  const lines = markdown
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter((line) => line.trim().startsWith('|'))
  const header = lines.findIndex((line) => /Official Domain Term/i.test(line))
  if (header === -1) return []

  const names = splitCells(lines[header] ?? '').map((name) => name.toLowerCase())
  const col = (prefix: string) => names.findIndex((name) => name.startsWith(prefix))
  const at = {
    domain: col('domain'),
    term: col('official'),
    symptom: col('symptom'),
    built: col('what we'),
    keyword: col('next-time'),
    anchor: col('code anchor'),
    project: col('project'),
  }

  return lines
    .slice(header + 1)
    .map(splitCells)
    .filter((row) => !row.every((cell) => /^:?-+:?$/.test(cell)))
    .map((row) => {
      const pick = (index: number) => (index === -1 ? '' : (row[index] ?? ''))
      return {
        domain: pick(at.domain),
        term: pick(at.term).replace(/\*\*/g, '').trim(),
        symptom: pick(at.symptom).replace(/^"|"$/g, ''),
        built: pick(at.built),
        keyword: pick(at.keyword).replace(/^"|"$/g, ''),
        anchor: pick(at.anchor).replace(/^`|`$/g, ''),
        project: pick(at.project),
      }
    })
    .filter((t) => t.term !== '' && !/^example$/i.test(t.domain) && !/^domain term$/i.test(t.term))
}

export const mergeLedgers = (
  project: Term[],
  global: Term[]
): Array<Term & { scope: 'project' | 'global' }> => {
  const held = new Set(project.map((term) => termKey(term.term)))
  return [
    ...project.map((term) => ({ ...term, scope: 'project' as const })),
    ...global
      .filter((term) => !held.has(termKey(term.term)))
      .map((term) => ({ ...term, scope: 'global' as const })),
  ]
}

export const parseReview = (tsv: string): ReviewEvent[] =>
  tsv
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.split('\t').map((field) => field.trim()))
    .flatMap(([date, term, kind]) => {
      const known = REVIEW_KINDS.find((one) => one === kind)
      return date && term && known && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? [{ date, term, kind: known }]
        : []
    })

const eventsOf = (term: string, events: ReviewEvent[]): ReviewEvent[] =>
  events.filter((event) => termKey(event.term) === termKey(term))

export const statusOf = (term: string, events: ReviewEvent[]): TermStatus => {
  const own = eventsOf(term, events)
  const used = own.filter((event) => event.kind === 'used').length
  if (used >= 2) return 'settled'
  return used > 0 || own.some((event) => event.kind.startsWith('quiz')) ? 'reviewing' : 'new'
}

export const isDue = (term: string, events: ReviewEvent[], today: string): boolean => {
  const quizzes = eventsOf(term, events).filter((event) => event.kind.startsWith('quiz'))
  const last = quizzes.at(-1)
  if (!last) return true

  const box = quizzes.reduce(
    (at, event) =>
      event.kind === 'quiz-pass' ? Math.min(at + 1, LEITNER_DAYS.length - 1) : 0,
    -1
  )
  const days = LEITNER_DAYS[Math.max(box, 0)] ?? 1
  return Date.parse(today) - Date.parse(last.date) >= days * DAY_MS
}

export const buildLedgerState = (
  projectMd: string,
  globalMd: string,
  reviewTsv: string,
  today: string
): {
  projectCount: number
  globalCount: number
  counts: StatusCounts
  terms: EnrichedTerm[]
  radar: RadarItem[]
  due: EnrichedTerm[]
} => {
  const project = parseLedger(projectMd)
  const global = parseLedger(globalMd)
  const events = parseReview(reviewTsv)
  const merged = mergeLedgers(project, global)

  const counts: StatusCounts = { new: 0, reviewing: 0, settled: 0 }
  const terms: EnrichedTerm[] = merged.map((term) => {
    const status = statusOf(term.term, events)
    counts[status] += 1
    const due = status !== 'settled' && isDue(term.term, events, today)
    return { ...term, status, due }
  })

  const held = new Set(terms.map((term) => termKey(term.term)))
  const radarSeen = new Map<string, RadarItem>()
  for (const event of events) {
    if (event.kind === 'radar' && !held.has(termKey(event.term))) {
      radarSeen.set(termKey(event.term), { term: event.term, date: event.date })
    }
  }

  return {
    projectCount: project.length,
    globalCount: global.length,
    counts,
    terms,
    radar: [...radarSeen.values()],
    due: terms.filter((term) => term.due),
  }
}

export const filterTerms = (terms: EnrichedTerm[], query: string): EnrichedTerm[] => {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return terms
  return terms.filter((term) => {
    const text = `${term.term} ${term.domain} ${term.symptom} ${term.keyword}`.toLowerCase()
    return words.every((word) => text.includes(word))
  })
}

export const groupByDomain = (terms: EnrichedTerm[]): Array<[string, EnrichedTerm[]]> => {
  const groups = new Map<string, EnrichedTerm[]>()
  for (const term of terms) {
    const domain = term.domain || 'Other'
    const list = groups.get(domain) ?? []
    list.push(term)
    groups.set(domain, list)
  }
  return [...groups.entries()]
}

export const searchUrlForTerm = (term: string): string =>
  `${SEARCH_URL}${encodeURIComponent(term)}`

export const statusBarLabel = (level: Level, total: number, due: number): string =>
  `unblur ${level} · ${total} terms · ${due} due`
