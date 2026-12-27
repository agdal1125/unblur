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
  uses: number
  lastUsed: string
  lastQuiz: string
  missed: boolean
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

export const termKey = (term: string): string => term.replace(/\*\*/g, '').trim().replace(/\s+/g, ' ').toLowerCase()

// Whether part of a saved term names it alone: another script, several words or an
// acronym. A plain word such as `(Physics)` turns up in prompts about anything.
const isOwnName = (part: string): boolean =>
  /[^\x00-\x7f]/.test(part) ? part.length >= 2
    : /\S[\s-]\S/.test(part) || (part.length >= 3 && /[A-Z].*[A-Z]/.test(part))

/**
 * Every name a saved term answers to: `Blinding (맹검)` is also `Blinding` and
 * `맹검`, and `Hard Light / Lighting Ratio` is also each side of the slash.
 */
export const termNames = (term: string): string[] => {
  const second: string[] = []
  const bare = term.replace(/[(（]([^)）]*)[)）]/g, (_, inner: string) => {
    second.push(inner, ...inner.split(/[/,、，]/))
    return ' '
  })
  const parts = [...second, ...bare.split(/\s[/+]\s/)].map((part) => part.trim()).filter(isOwnName)
  return [...new Set([term, bare, ...parts].map(termKey))].filter(Boolean)
}

/** Every name the saved terms answer to. */
export const heldNames = (terms: Term[]): Set<string> =>
  new Set(terms.flatMap((term) => termNames(term.term)))

const splitCells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replace(/\\\|/g, '|').trim())

export const parseLedger = (markdown: string): Term[] => {
  const lines = markdown
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n')

  const header = lines.findIndex((line) => line.trim().startsWith('|') && /Official Domain Term/i.test(line))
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

  const end = lines.findIndex((line, i) => i > header && line.trim() !== '' && !line.trim().startsWith('|'))
  const seen = new Set<string>()
  return lines
    .slice(header + 1, end < 0 ? undefined : end)
    .map(splitCells)
    .filter((row) => row.length >= 2 && !row.every((cell) => /^:?-+:?$/.test(cell)))
    .map((row) => {
      const pick = (index: number) => (index === -1 ? '' : (row[index] ?? ''))
      return {
        domain: pick(at.domain).replace(/\s+/g, ' '),
        term: pick(at.term).replace(/\*\*/g, '').trim().replace(/\s+/g, ' '),
        symptom: pick(at.symptom).replace(/^"|"$/g, ''),
        built: pick(at.built),
        keyword: pick(at.keyword).replace(/^"|"$/g, ''),
        anchor: pick(at.anchor).replace(/^`|`$/g, ''),
        project: pick(at.project),
      }
    })
    .filter((t) => {
      const key = termKey(t.term)
      if (!key || seen.has(key) || /^example$/i.test(t.domain) || key === 'official domain term') return false
      seen.add(key)
      return true
    })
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

const RECALL =
  'When a Learning term is what a vague prompt describes, name it in place of the Unblurred line, once per session:\n' +
  '> **Recall:** **[Term]** again. Next time say: "[short prompt containing the exact term]".'

/**
 * What a session is told about the saved terms. Only a settled term is known:
 * saving one the user has not typed yet must not make its name go silent.
 * Spends the context budget on recent project terms first, then global names.
 */
export const knownContext = (
  project: Term[], global: Term[], events: ReviewEvent[], today: string
): string => {
  const names: string[] = []
  const seen = new Set<string>()
  let remaining = 320
  for (const rows of [project, global]) {
    for (let i = rows.length - 1; i >= 0 && names.length < 24; i--) {
      const name = rows[i]?.term ?? ''
      const key = termKey(name)
      if (!key || seen.has(key) || name.length > 64 || name.length + 2 > remaining) continue
      seen.add(key)
      remaining -= name.length + 2
      names.push(name)
    }
  }
  const settled = new Set(
    reviewTerms(mergeLedgers(project, global), events, today)
      .filter((term) => term.status === 'settled')
      .map((term) => termKey(term.term)))
  names.reverse()
  const known = names.filter((name) => settled.has(termKey(name)))
  const learning = names.filter((name) => !settled.has(termKey(name)))
  return [
    known.length ? 'Known: ' + known.join(', ') + '.' : '',
    learning.length ? 'Learning (saved, not known yet): ' + learning.join(', ') + '.\n' + RECALL : '',
  ].filter(Boolean).join('\n')
}

export const parseReview = (tsv: string): ReviewEvent[] =>
  tsv
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.split('\t').map((field) => field.trim()))
    .flatMap(([date, term, kind, extra]) => {
      const known = REVIEW_KINDS.find((one) => one === kind)
      return extra === undefined && date && term && known && /^\d{4}-\d{2}-\d{2}$/.test(date)
        && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date)
        ? [{ date, term, kind: known }]
        : []
    })

// Index once per snapshot. Same-day quiz attempts keep their log order.
export const reviewTerms = <T extends Term>(terms: T[], events: ReviewEvent[], today: string) => {
  const history = new Map<string, ReviewEvent[]>()
  for (const event of events) {
    if (event.kind === 'radar' || event.date > today) continue
    const key = termKey(event.term)
    const list = history.get(key) ?? []
    list.push(event)
    history.set(key, list)
  }
  return terms.map(term => {
    const own = termNames(term.term).flatMap((name) => history.get(name) ?? [])
    let uses = 0, box = -1
    let lastUsed = '', lastQuiz = '', missed = false
    for (const event of own.sort((a, b) => a.date.localeCompare(b.date))) {
      if (event.kind === 'used') {
        uses++
        lastUsed = event.date
      } else {
        lastQuiz = event.date
        missed = event.kind === 'quiz-fail'
        box = missed ? 0 : Math.min(box + 1, LEITNER_DAYS.length - 1)
      }
    }
    const status: TermStatus = uses >= 2 ? 'settled' : uses || lastQuiz ? 'reviewing' : 'new'
    const due = status !== 'settled' && (!lastQuiz ||
      Date.parse(today) - Date.parse(lastQuiz) >= (LEITNER_DAYS[box] ?? 1) * DAY_MS)
    return { ...term, uses, lastUsed, lastQuiz, missed, status, due }
  })
}

type Reviewed = ReturnType<typeof reviewTerms>[number]

export const reviewQueue = <T extends Reviewed>(terms: T[]) =>
  terms.filter(t => t.due).sort((a, b) =>
    Number(b.missed) - Number(a.missed) ||
    Number(!!b.lastQuiz) - Number(!!a.lastQuiz) ||
    a.lastQuiz.localeCompare(b.lastQuiz))

// Breadth of real use breaks the bias toward domains saved in bulk.
export const studyPlan = (terms: Reviewed[], due: Reviewed[], radar: RadarItem[]) => {
  const interests = groupByDomain(terms)
    .filter(([domain, list]) => termKey(domain) !== 'other' && list.length >= 2)
    .map(([domain, list]) => ({
      domain, saved: list.length, reused: list.filter(t => t.uses > 0).length,
    }))
    .sort((a, b) => b.reused - a.reused || b.saved - a.saved)
    .slice(0, 3)
  const focus = interests[0]?.domain
  const inFocus = (t: Reviewed) => !!focus && termKey(t.domain) === termKey(focus)
  const first = due[0]
  const target = first?.lastQuiz ? first : due.find(inFocus) ?? first
  const peers = terms.filter(t => inFocus(t) && t.term !== target?.term && (t.due || t.status === 'settled'))
  const pair = peers.find(t => t.uses) ?? peers[0]
  const next = target
    ? {
        term: target.term,
        reason: target.missed ? 'Missed last quiz' : target.lastQuiz ? 'Review due' : 'First recall',
        task: pair && inFocus(target) && !target.missed
          ? 'Compare ' + target.term + ' with ' + pair.term + '. When would you choose each?'
          : 'Explain how ' + target.term + ' works' +
            (target.anchor ? ' in ' + target.anchor : '') + '. Give one example.',
      }
    : radar[0] ? {
        term: radar[0].term, reason: 'Radar · optional',
        task: 'Where might ' + radar[0].term + ' matter in your project? Give a test case.',
      } : pair?.status === 'settled' ? {
        term: pair.term, reason: 'Extension · optional',
        task: 'Design a small experiment to test the limits of ' + pair.term + '. What would you measure?',
      } : null
  return { interests, next }
}

export const buildLedgerState = (
  projectMd: string, globalMd: string, reviewTsv: string, today: string
) => {
  const project = parseLedger(projectMd)
  const global = parseLedger(globalMd)
  const events = parseReview(reviewTsv).filter(e => e.date <= today)
  const terms = reviewTerms(mergeLedgers(project, global), events, today)
  const counts: StatusCounts = { new: 0, reviewing: 0, settled: 0 }
  for (const term of terms) counts[term.status]++

  const held = heldNames(terms)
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
    due: reviewQueue(terms),
  }
}

export const filterTerms = <T extends Term & Partial<EnrichedTerm>>(terms: T[], query: string): T[] => {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return terms
  return terms.filter((term) => {
    const text = `${term.term} ${term.domain} ${term.symptom} ${term.keyword} ${term.built} ${term.anchor} ${term.project} ${term.status ?? ''}`.toLowerCase()
    return words.every(word => {
      if (word === 'is:used') return !!term.uses
      if (word === 'is:due') return !!term.due
      return text.includes(word)
    })
  })
}

export const groupByDomain = <T extends Term>(terms: T[]): Array<[string, T[]]> => {
  const groups = new Map<string, T[]>()
  const labels = new Map<string, string>()
  for (const term of terms) {
    const key = termKey(term.domain || 'Other')
    const domain = labels.get(key) ?? (term.domain || 'Other')
    labels.set(key, domain)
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
