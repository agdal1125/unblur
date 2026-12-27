import { expect, test } from 'claude-code/testing'

import {
  bar,
  dueTerms,
  filterTerms,
  linkOfTerm,
  termCard,
  termList,
  termOfLink,
  extractNotes,
  isSkillTurn,
  mergeLedgers,
  parseLedger,
  parseReview,
  radarBacklog,
  statusOf,
  stepUsage,
  termsUsedIn,
} from './core'

const ANSWER = `> **Unblurred:** 말씀하신 건 **Veiling Glare(베일링 글레어)** + **Squint(눈 찡그림) 반응**입니다.
> **Approach:** 빛의 조건, 렌즈 아티팩트, 얼굴 반응을 각각 키워드로 지정합니다.

본문 설명입니다.

> **Radar (Next Bottlenecks):**
> - **Dynamic Range Clipping(다이내믹 레인지 클리핑):** 노출을 고르게 맞추려는 경향.
> - **Catchlight(캐치라이트):** 눈동자 반사광.

어떤 도구로 생성하시나요?`

const PROJECT = `# Domain Vocabulary Ledger

| Domain | Official Domain Term | Symptom / What You Asked | What We Actually Built | Next-Time Prompt Keyword | Code Anchor |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Game Feel | **Coyote Time** | "Jump feels unresponsive" | 100ms grace period | "Add 100ms coyote time" | \`src/jump.ts\` |
`

const GLOBAL = `| Domain | Official Domain Term | Symptom / What You Asked | What We Actually Built | Next-Time Prompt Keyword | Code Anchor | Project |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Game Feel | **coyote time** | dup | dup | dup | | arcade |
| Cinematography | **Veiling Glare** | "눈부심" | lens haze keywords | "veiling glare, washed-out contrast" | | (no project) |
`

const term = (name: string) => parseLedger(GLOBAL).filter(t => t.term === name)

test('notes give localized terms their canonical names', async () => {
  const notes = extractNotes(ANSWER)

  expect(notes.unblurred).toEqual(['Veiling Glare', 'Squint'])
  expect(notes.radar).toEqual(['Dynamic Range Clipping', 'Catchlight'])
  expect(notes.chars).toBeGreaterThan(100)
  expect(notes.chars).toBeLessThan(ANSWER.length)
})

test('an answer without notes costs nothing', async () => {
  expect(extractNotes('plain **bold** answer\n> a quote')).toEqual({
    unblurred: [],
    radar: [],
    chars: 0,
  })
})

test('both ledger layouts parse, and the project term wins a duplicate', async () => {
  const merged = mergeLedgers(parseLedger(PROJECT), parseLedger(GLOBAL))

  expect(merged.map(t => t.term)).toEqual(['Coyote Time', 'Veiling Glare'])
  expect(merged[0]?.keyword).toBe('Add 100ms coyote time')
  expect(merged[1]?.project).toBe('(no project)')
})

test('a term is new, then reviewing, then settled by use', async () => {
  const log = (lines: string[]) => parseReview(lines.join('\n'))

  expect(statusOf('Veiling Glare', [])).toBe('new')
  expect(
    statusOf('Veiling Glare', log(['2026-12-09\tVeiling Glare\tquiz-fail'])),
  ).toBe('reviewing')
  expect(
    statusOf(
      'veiling glare',
      log(['2026-12-09\tVeiling Glare\tused', '2026-12-10\tVeiling Glare\tused']),
    ),
  ).toBe('settled')
})

test('review follows Leitner boxes and skips broken log lines', async () => {
  const events = parseReview(
    [
      '2026-12-01\tVeiling Glare\tquiz-pass',
      'garbage line',
      '2026-12-02\tVeiling Glare\tquiz-pass',
      '2026-12-02\tVeiling Glare\tnot-a-kind',
    ].join('\n'),
  )
  const due = (today: string) =>
    dueTerms(term('Veiling Glare'), events, today).length

  expect(events.length).toBe(2)
  expect(due('2026-12-04')).toBe(0)
  expect(due('2026-12-05')).toBe(1)
  expect(dueTerms(term('Veiling Glare'), [], '2026-12-09').length).toBe(1)
})

test('use is matched on whole words in any case', async () => {
  const terms = parseLedger(GLOBAL)

  expect(termsUsedIn('add VEILING GLARE to the shot', terms)).toEqual([
    'Veiling Glare',
  ])
  expect(termsUsedIn('unveiling glares', terms)).toEqual([])
  expect(termsUsedIn('unveiling glare, then veiling glare를 적용', terms)).toEqual(['Veiling Glare'])
})

test('a term saved with a second name is used under any of its names', async () => {
  const rows = ['Blinding (맹검)', 'Typographic Ligature (fi/fl)', 'Head-of-Line (HoL) Blocking']
  const terms = parseLedger(
    GLOBAL + rows.map(name => `| D | **${name}** | s | b | k | | |\n`).join(''),
  )
  const used = (text: string) => termsUsedIn(text, terms)

  expect(used('에이전트에 blinding을 적용해줘')).toEqual(['Blinding (맹검)'])
  expect(used('맹검을 적용해줘')).toEqual(['Blinding (맹검)'])
  expect(used('add Blinding (맹검)')).toEqual(['Blinding (맹검)'])
  expect(used('turn off the typographic ligature')).toEqual(['Typographic Ligature (fi/fl)'])
  expect(used('fix the wi-fi page')).toEqual([])
  expect(used('avoid head-of-line blocking')).toEqual(['Head-of-Line (HoL) Blocking'])
  expect(used('unblinding the data')).toEqual([])
  expect(radarBacklog(parseReview('2026-12-09\tBlinding\tradar'), terms)).toEqual([])
})

test('a second name counts only when it is distinct on its own', async () => {
  const rows = [
    'Tunneling (Physics)',
    'Hard Light / Lighting Ratio',
    'Entity / Snapshot Interpolation',
    'Physics Tunneling / Continuous Collision Detection (CCD)',
    'Idempotency-Key',
  ]
  const terms = parseLedger(
    GLOBAL + rows.map(name => `| D | **${name}** | s | b | k | | |\n`).join(''),
  )
  const used = (text: string) => termsUsedIn(text, terms)

  expect(used('the physics feel off')).toEqual([])
  expect(used('delete the entity')).toEqual([])
  expect(used('use hard light here')).toEqual(['Hard Light / Lighting Ratio'])
  expect(used('enable CCD')).toEqual(['Physics Tunneling / Continuous Collision Detection (CCD)'])
  expect(used('send an idempotency key')).toEqual(['Idempotency-Key'])
})

test('a note keeps the words after a second name in the middle', async () => {
  const [hol] = extractNotes('> **Unblurred:** **Head-of-Line (HoL) Blocking** — one stall blocks all.').unblurred
  const held = parseLedger(GLOBAL + '| D | **Head-of-Line (HoL) Blocking** | s | b | k | | |\n')

  expect(hol).toBe('Head-of-Line Blocking')
  expect(radarBacklog([{ date: '2026-12-09', term: hol!, kind: 'radar' }], held)).toEqual([])
})

test('a Recall note costs tokens and names nothing new', async () => {
  const recall = '> **Recall:** **Blinding** again. Next time say: "add blinding".\n> **Approach:** x'

  expect(extractNotes(`${recall}\n\nBody.`)).toEqual({
    unblurred: [],
    radar: [],
    chars: recall.length + 1,
  })
})

test('radar backlog drops a term once a ledger holds it', async () => {
  const events = parseReview(
    '2026-12-09\tCatchlight\tradar\n2026-12-09\tVeiling Glare\tradar',
  )

  expect(radarBacklog(events, parseLedger(GLOBAL))).toEqual(['Catchlight'])
})

test('a step is priced: cached rule at a tenth, output at five times', async () => {
  const usage = {
    input_tokens: 10,
    output_tokens: 1000,
    cache_read_input_tokens: 5000,
    cache_creation_input_tokens: 0,
  }
  const chat = stepUsage({ usage, answer: ANSWER, ruleTokens: 400, isSkill: false })
  const skill = stepUsage({ usage, answer: ANSWER, ruleTokens: 400, isSkill: true })

  expect(chat.fixed).toBe(40)
  expect(chat.notes).toBeGreaterThan(0)
  expect(chat.notes).toBeLessThan(5000)
  expect(chat.skills).toBe(0)
  expect(chat.session).toBe(5510)
  expect(skill).toEqual({ fixed: 40, notes: 0, skills: 5000, session: 5510 })
  expect(isSkillTurn('unblur:glossary', '')).toBe(true)
  expect(isSkillTurn(undefined, 'Go deeper on Halation')).toBe(true)
  expect(isSkillTurn(undefined, 'fix the jump')).toBe(false)
})

test('the list groups terms by domain and each link names its term', async () => {
  const terms = mergeLedgers(parseLedger(PROJECT), parseLedger(GLOBAL))
  const list = termList(terms, [])

  expect(list).toBe(
    [
      '**Game Feel**',
      '- ○ [Coyote Time](https://www.google.com/search?q=Coyote%20Time)',
      '',
      '**Cinematography**',
      '- ○ [Veiling Glare](https://www.google.com/search?q=Veiling%20Glare)',
    ].join('\n'),
  )
  expect(termOfLink(linkOfTerm('Network Separation (망분리)'))).toBe(
    'Network Separation (망분리)',
  )
  expect(termOfLink('https://example.com/')).toBe('')
})

test('the filter matches term or domain, every word', async () => {
  const terms = mergeLedgers(parseLedger(PROJECT), parseLedger(GLOBAL))

  expect(filterTerms(terms, 'cinema glare').map(t => t.term)).toEqual([
    'Veiling Glare',
  ])
  expect(filterTerms(terms, '').length).toBe(2)
  expect(filterTerms(terms, 'netcode')).toEqual([])
})

test('a card leaves out what the ledger row does not hold', async () => {
  const [glare] = term('Veiling Glare')
  const card = termCard(glare!, 'reviewing')

  expect(card).toContain('### Veiling Glare')
  expect(card).toContain('◐ reviewing · Cinematography · (no project)')
  expect(card).toContain('**Next time:** `veiling glare, washed-out contrast`')
  expect(card).not.toContain('**Code:**')
  expect(bar(1, 4)).toBe('███░░░░░░░')
  expect(bar(0, 0)).toBe('░░░░░░░░░░')
})
