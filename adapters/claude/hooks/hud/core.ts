import type {
  Level,
  Notes,
  ReviewEvent,
  ReviewKind,
  Term,
  TermStatus,
  Usage,
} from '../../types'

export const LEVELS: readonly Level[] = ['lite', 'full', 'deep', 'off']
export const NO_USAGE: Usage = { fixed: 0, notes: 0, skills: 0, session: 0 }

const REVIEW_KINDS: readonly ReviewKind[] = [
  'quiz-pass',
  'quiz-fail',
  'used',
  'radar',
]
const LEITNER_DAYS = [1, 3, 7, 14, 30]
const DAY_MS = 86_400_000
const SKILL_COMMANDS = ['glossary', 'unblur-quiz', 'unblur-help', 'unblur']

export const toLevel = (text: string | undefined): Level | null => {
  const word = (text ?? '').trim().toLowerCase()

  return LEVELS.find(level => level === word) ?? null
}

export const termKey = (term: string): string =>
  term.replace(/\*\*/g, '').trim().toLowerCase()

const cells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map(cell => cell.trim())

/**
 * Reads the ledger's table by its header names, so the project ledger (six
 * columns) and the global one (a `Project` column more) parse alike.
 */
export const parseLedger = (markdown: string): Term[] => {
  const lines = markdown.split('\n').filter(line => line.trim().startsWith('|'))
  const header = lines.findIndex(line => /Official Domain Term/i.test(line))

  if (header === -1) {
    return []
  }

  const names = cells(lines[header] ?? '').map(name => name.toLowerCase())
  const column = (start: string) =>
    names.findIndex(name => name.startsWith(start))
  const at = {
    domain: column('domain'),
    term: column('official'),
    symptom: column('symptom'),
    built: column('what we'),
    keyword: column('next-time'),
    anchor: column('code anchor'),
    project: column('project'),
  }

  return lines
    .slice(header + 1)
    .map(cells)
    .filter(row => !row.every(cell => /^:?-+:?$/.test(cell)))
    .map(row => {
      const pick = (index: number) => (index === -1 ? '' : (row[index] ?? ''))

      return {
        domain: pick(at.domain),
        term: pick(at.term).replace(/\*\*/g, '').trim(),
        symptom: pick(at.symptom),
        built: pick(at.built),
        keyword: pick(at.keyword).replace(/^"|"$/g, ''),
        anchor: pick(at.anchor),
        project: pick(at.project),
      }
    })
    .filter(term => term.term !== '')
}

/** The project's terms first, then the global ones it does not hold. */
export const mergeLedgers = (project: Term[], global: Term[]): Term[] => {
  const held = new Set(project.map(term => termKey(term.term)))

  return [...project, ...global.filter(term => !held.has(termKey(term.term)))]
}

const boldSpans = (line: string): string[] =>
  [...line.matchAll(/\*\*([^*]+)\*\*/g)].map(match => match[1] ?? '')

const canonical = (span: string): string =>
  (span.split(/[(（]/)[0] ?? '').replace(/:$/, '').trim()

/**
 * Finds the Unblurred and Radar blockquotes in an answer: the terms each
 * names, and how many of the answer's characters the notes take.
 */
export const extractNotes = (answer: string): Notes => {
  const unblurred: string[] = []
  const radar: string[] = []
  let chars = 0
  let block: 'unblurred' | 'radar' | null = null

  for (const line of answer.split('\n')) {
    if (!line.trimStart().startsWith('>')) {
      block = null
      continue
    }

    if (/\*\*Unblurred:?\*\*/i.test(line)) {
      block = 'unblurred'
      unblurred.push(...boldSpans(line).slice(1).map(canonical))
    } else if (/\*\*Radar[^*]*\*\*/i.test(line)) {
      block = 'radar'
    } else if (block === 'radar') {
      radar.push(...boldSpans(line).slice(0, 1).map(canonical))
    }

    if (block !== null) {
      chars += line.length + 1
    }
  }

  const clean = (terms: string[]) => [
    ...new Map(
      terms.filter(term => term !== '').map(term => [termKey(term), term]),
    ).values(),
  ]

  return { unblurred: clean(unblurred), radar: clean(radar), chars }
}

export const parseReview = (tsv: string): ReviewEvent[] =>
  tsv
    .split('\n')
    .map(line => line.split('\t').map(field => field.trim()))
    .flatMap(([date, term, kind]) => {
      const known = REVIEW_KINDS.find(one => one === kind)

      return date && term && known && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? [{ date, term, kind: known }]
        : []
    })

export const reviewLine = (event: ReviewEvent): string =>
  `${event.date}\t${event.term}\t${event.kind}\n`

const eventsOf = (term: string, events: ReviewEvent[]): ReviewEvent[] =>
  events.filter(event => termKey(event.term) === termKey(term))

export const statusOf = (term: string, events: ReviewEvent[]): TermStatus => {
  const own = eventsOf(term, events)
  const used = own.filter(event => event.kind === 'used').length

  if (used >= 2) {
    return 'settled'
  }

  return used > 0 || own.some(event => event.kind.startsWith('quiz'))
    ? 'reviewing'
    : 'new'
}

/**
 * A term never quizzed is due at once. A pass moves it one Leitner box up,
 * a fail back to the first; it is due again once that box's days have gone.
 */
export const isDue = (
  term: string,
  events: ReviewEvent[],
  today: string,
): boolean => {
  const quizzes = eventsOf(term, events).filter(event =>
    event.kind.startsWith('quiz'),
  )
  const last = quizzes.at(-1)

  if (last === undefined) {
    return true
  }

  const box = quizzes.reduce(
    (at, event) =>
      event.kind === 'quiz-pass'
        ? Math.min(at + 1, LEITNER_DAYS.length - 1)
        : 0,
    -1,
  )
  const days = LEITNER_DAYS[Math.max(box, 0)] ?? 1

  return Date.parse(today) - Date.parse(last.date) >= days * DAY_MS
}

export const dueTerms = (
  terms: Term[],
  events: ReviewEvent[],
  today: string,
): Term[] =>
  terms.filter(
    term =>
      statusOf(term.term, events) !== 'settled' &&
      isDue(term.term, events, today),
  )

/** The ledger terms a prompt spells out, whole words, any case. */
export const termsUsedIn = (text: string, terms: Term[]): string[] => {
  const lower = text.toLowerCase()

  return terms
    .map(term => term.term)
    .filter(term => {
      const at = lower.indexOf(term.toLowerCase())
      const before = lower[at - 1] ?? ' '
      const after = lower[at + term.length] ?? ' '

      return at !== -1 && !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)
    })
}

/** Radar terms no ledger holds yet, each once, oldest first. */
export const radarBacklog = (events: ReviewEvent[], terms: Term[]): string[] => {
  const held = new Set(terms.map(term => termKey(term.term)))
  const seen = new Map<string, string>()

  for (const event of events) {
    if (event.kind === 'radar' && !held.has(termKey(event.term))) {
      seen.set(termKey(event.term), event.term)
    }
  }

  return [...seen.values()]
}

export const isSkillTurn = (
  command: string | undefined,
  text: string,
): boolean => {
  const name = (command ?? '').split(':').at(-1) ?? ''

  return SKILL_COMMANDS.includes(name) || /^\s*go deeper on\b/i.test(text)
}

export type StepUsage = {
  input_tokens: number
  output_tokens: number
  cache_read_input_tokens: number
  cache_creation_input_tokens: number
}

// What a token costs next to a fresh input token. The rule block is read from
// the prompt cache on every request, and the notes are output.
const PRICE = { cacheRead: 0.1, cacheWrite: 1.25, output: 5 }

/**
 * One model request's share for Unblur, an estimate in input-token
 * equivalents by price: the rule block rides every request as cached input
 * (`fixed`), the notes are a part of the output by their share of the answer's
 * characters (`notes`), and a turn a skill started counts its whole output
 * (`skills`). `session` is the whole request on the same scale.
 */
export const stepUsage = (args: {
  usage: StepUsage
  answer: string
  ruleTokens: number
  isSkill: boolean
}): Usage => {
  const { usage, answer, ruleTokens, isSkill } = args
  const output = usage.output_tokens * PRICE.output
  const session =
    usage.input_tokens +
    output +
    usage.cache_read_input_tokens * PRICE.cacheRead +
    usage.cache_creation_input_tokens * PRICE.cacheWrite
  const share =
    answer.length === 0
      ? 0
      : Math.min(1, extractNotes(answer).chars / answer.length)

  return {
    fixed: ruleTokens * PRICE.cacheRead,
    notes: isSkill ? 0 : output * share,
    skills: isSkill ? output : 0,
    session,
  }
}

export const addUsage = (a: Usage, b: Usage): Usage => ({
  fixed: a.fixed + b.fixed,
  notes: a.notes + b.notes,
  skills: a.skills + b.skills,
  session: a.session + b.session,
})

export const unblurTokens = (usage: Usage): number =>
  usage.fixed + usage.notes + usage.skills

export const compact = (tokens: number): string =>
  tokens < 1000
    ? String(Math.round(tokens))
    : `${(tokens / 1000).toFixed(1)}k`

export const sharePercent = (usage: Usage): string =>
  usage.session === 0
    ? '0%'
    : `${((unblurTokens(usage) / usage.session) * 100).toFixed(1)}%`

export const MARK: Record<TermStatus, string> = {
  new: '○',
  reviewing: '◐',
  settled: '●',
}

export const statusCounts = (
  terms: Term[],
  events: ReviewEvent[],
): Record<TermStatus, number> => {
  const counts = { new: 0, reviewing: 0, settled: 0 }

  for (const term of terms) {
    counts[statusOf(term.term, events)] += 1
  }

  return counts
}

export const filterTerms = (terms: Term[], query: string): Term[] => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)

  return terms.filter(term => {
    const text = `${term.term} ${term.domain}`.toLowerCase()

    return words.every(word => text.includes(word))
  })
}

const SEARCH = 'https://www.google.com/search?q='

/**
 * A term's link in a list. The pane answers a press by opening the term; a
 * surface that follows the link instead lands on a search for it.
 */
export const linkOfTerm = (term: string): string =>
  SEARCH + encodeURIComponent(term)

export const termOfLink = (href: string): string =>
  href.startsWith(SEARCH) ? decodeURIComponent(href.slice(SEARCH.length)) : ''

const inline = (text: string): string => text.replace(/[\[\]`*_]/g, '')

/** The terms as a markdown list under their domains, each a link. */
export const termList = (terms: Term[], events: ReviewEvent[]): string => {
  const groups = new Map<string, Term[]>()

  for (const term of terms) {
    const domain = term.domain || 'Other'
    groups.set(domain, [...(groups.get(domain) ?? []), term])
  }

  return [...groups]
    .map(
      ([domain, list]) =>
        `**${inline(domain)}**\n` +
        list
          .map(
            term =>
              `- ${MARK[statusOf(term.term, events)]} [${inline(term.term)}](${linkOfTerm(term.term)})`,
          )
          .join('\n'),
    )
    .join('\n\n')
}

/** One term in full: what was asked, what was built, what to type next. */
export const termCard = (term: Term, status: TermStatus): string =>
  [
    `### ${inline(term.term)}`,
    [`${MARK[status]} ${status}`, term.domain, term.project]
      .filter(Boolean)
      .join(' · '),
    term.symptom && `> ${term.symptom}`,
    term.built && `**Built:** ${term.built}`,
    term.keyword && `**Next time:** \`${term.keyword.replace(/`/g, '')}\``,
    term.anchor && `**Code:** ${term.anchor}`,
  ]
    .filter(Boolean)
    .join('\n\n')

/** A ten-cell text bar, for a mono Text. */
export const bar = (part: number, whole: number): string => {
  const filled = whole <= 0 ? 0 : Math.round((part / whole) * 10)

  return '█'.repeat(filled) + '░'.repeat(10 - filled)
}
