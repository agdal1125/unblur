import type {
  Level,
  Notes,
  ReviewEvent,
  Term,
  TermStatus,
  Usage,
} from '../../types'

export const NO_USAGE: Usage = { fixed: 0, notes: 0, skills: 0, session: 0 }

import { LEVELS, reviewTerms, reviewQueue, termKey, termNames, heldNames, MARK, groupByDomain } from '../../../orca/core'
export { LEVELS, parseLedger, parseReview, mergeLedgers, termKey, filterTerms, MARK,
  reviewTerms, reviewQueue, studyPlan, knownContext, heldNames } from '../../../orca/core'

const SKILL_COMMANDS = ['glossary', 'unblur-quiz', 'unblur-help', 'unblur-panel', 'unblur']

export const toLevel = (text: string | undefined): Level | null => {
  const word = (text ?? '').trim().toLowerCase()

  return LEVELS.find(level => level === word) ?? null
}

const boldSpans = (line: string): string[] =>
  [...line.matchAll(/\*\*([^*]+)\*\*/g)].map(match => match[1] ?? '')

// Cuts at a second name, or lifts it out when the term goes on: `Head-of-Line (HoL) Blocking`.
const canonical = (span: string): string =>
  (span.replace(/\s*[(（][^)）]*[)）](?=\s+[A-Za-z])/g, '').split(/[(（]/)[0] ?? '')
    .replace(/:$/, '')
    .trim()

/**
 * Finds the Unblurred, Recall and Radar blockquotes in an answer: the terms
 * they name for the first time, and how many of its characters they take.
 */
export const extractNotes = (answer: string): Notes => {
  const unblurred: string[] = []
  const radar: string[] = []
  let chars = 0
  let block: 'unblurred' | 'recall' | 'radar' | null = null

  for (const line of answer.split('\n')) {
    if (!line.trimStart().startsWith('>')) {
      block = null
      continue
    }

    if (/\*\*Unblurred:?\*\*/i.test(line)) {
      block = 'unblurred'
      unblurred.push(...boldSpans(line).slice(1).map(canonical))
    } else if (/\*\*Recall:?\*\*/i.test(line)) {
      block = 'recall'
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

export const reviewLine = (event: ReviewEvent): string =>
  `${event.date}\t${event.term}\t${event.kind}\n`

export const statusOf = (name: string, events: ReviewEvent[]): TermStatus => {
  const term = { term: name, domain: '', symptom: '', built: '', keyword: '', anchor: '', project: '' }
  return reviewTerms([term], events, '9999-12-31')[0]?.status ?? 'new'
}

export const dueTerms = (terms: Term[], events: ReviewEvent[], today: string) =>
  reviewQueue(reviewTerms(terms, events, today))

const plain = (text: string): string => text.toLowerCase().replace(/[\s-]+/g, ' ').trim()

/** The ledger terms a prompt spells out by any of their names, whole words, any case. */
export const termsUsedIn = (text: string, terms: Term[]): string[] => {
  const lower = plain(text)

  const isSpelled = (name: string): boolean => {
    for (let at = lower.indexOf(name); at >= 0; at = lower.indexOf(name, at + 1)) {
      const before = lower[at - 1] ?? ' '
      const after = lower[at + name.length] ?? ' '
      if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return true
    }
    return false
  }

  return terms.map(term => term.term).filter(term =>
    termNames(term).map(plain).filter(Boolean).some(isSpelled),
  )
}

/** Radar terms no ledger holds yet, each once, oldest first. */
export const radarBacklog = (events: ReviewEvent[], terms: Term[]): string[] => {
  const held = heldNames(terms)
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
export const termList = (terms: (Term & { status?: TermStatus })[], events: ReviewEvent[]): string => {
  return groupByDomain(terms)
    .map(
      ([domain, list]) =>
        `**${inline(domain)}**\n` +
        list
          .map(
            term =>
              `- ${MARK[term.status ?? statusOf(term.term, events)]} [${inline(term.term)}](${linkOfTerm(term.term)})`,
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
