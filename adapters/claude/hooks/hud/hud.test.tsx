import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const HOME = '/home/u'
const REVIEW = `${HOME}/.claude/unblur/review.tsv`
const GLOBAL = `${HOME}/.claude/unblur/GLOSSARY.md`
const BAND = {
  plugin: 'unblur',
  surface: 'desktop',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false },
} as const

const ANSWER = `> **Unblurred:** You are describing **Veiling Glare** — lens haze.
> **Approach:** Implementing via **Lens Artifact Keywords**.

Body.

> **Radar (Next Bottlenecks):**
> - **Catchlight:** the eye highlight fakes the squint.`

const LEDGER = `| Domain | Official Domain Term | Symptom / What You Asked | What We Actually Built | Next-Time Prompt Keyword | Code Anchor | Project |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Cinematography | **Veiling Glare** | "glare" | haze keywords | "veiling glare" | | |
`

const USAGE = {
  input_tokens: 10,
  output_tokens: 400,
  cache_read_input_tokens: 9000,
  cache_creation_input_tokens: 0,
  model: 'claude-test',
}

/** Stands for the engine: files in memory, a clock, and a model's answer. */
const world = (on: On, files: Record<string, string>, env = {}) => {
  const submitted: string[] = []
  mock.clock(on, { now: Date.parse('2026-12-09T03:00:00Z') })
  mock.store(on)
  mock.env(on, { HOME, ...env })
  const norm = (p: string) => p.replace(/^[A-Za-z]:/, '').replace(/\\/g, '/')
  on('fs.exists', (_, e) => ({ value: norm(e.path) in files }))
  on('fs.read', (_, e) => ({ value: files[norm(e.path)] ?? '' }))
  on('fs.write', (_, e) => {
    files[norm(e.path)] = e.text

    return { value: undefined }
  })
  on('command.register', () => ({ value: { command: 'unblur-panel' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('command.run', (_, e) => {
    submitted.push(`/${e.command} ${e.args}`.trim())

    return {}
  })
  on('turn.step', async function* (_, e) {
    return {
      turnId: e.turnId,
      index: e.index,
      answer: ANSWER,
      toolUses: [],
      stopReason: 'end_turn',
      usage: USAGE,
    }
  })
  on('turn.complete', () => ({ text: '' }))

  return { files, submitted }
}

const step = { turnId: 't1', index: 0, model: 'claude-test', messageCount: 1 }
const start = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('a new term in an answer is offered for saving', async ($, on) => {
  const { files, submitted } = world(on, {})
  await $.session.start(start)
  for await (const _ of $.turn.step(step)) {
  }

  const ui = await $.ui.mount(BAND)
  const save = await ui.find({ type: 'Button', text: /Save/ })
  expect(save?.text).toBe('Save 1 new')
  expect((await ui.find({ type: 'Text', text: /unblur/ }))?.text).toMatch(
    /^unblur full · 0 terms · 0 due · ≈[\d.]+k? tok \(\d+\.\d%\)/,
  )

  await ui.press({ key: 'save' })
  expect(submitted).toEqual(['/unblur:glossary'])
  expect(files[REVIEW]).toBe('2026-12-09\tCatchlight\tradar\n')
  await ui.unmount()
})

test('a term the ledger holds is not offered again, and its use is logged', async ($, on) => {
  const { files } = world(on, { [GLOBAL]: LEDGER })
  await $.session.start(start)
  for await (const _ of $.turn.step(step)) {
  }
  await $.prompt.submit({ text: 'add veiling glare to the shot' })

  const ui = await $.ui.mount(BAND)
  expect(await ui.find({ type: 'Button', text: /Save/ })).toBeUndefined()
  expect((await ui.find({ type: 'Text', text: /unblur/ }))?.text).toMatch(
    /1 terms · 1 due/,
  )
  expect(files[REVIEW]).toBe(
    '2026-12-09\tCatchlight\tradar\n2026-12-09\tVeiling Glare\tused\n',
  )
  await ui.unmount()
})

test('a term saved with a localized name is held and used under either name', async ($, on) => {
  const dir = '/elsewhere'
  const { files } = world(
    on,
    { [`${dir}/GLOSSARY.md`]: LEDGER.replace('Veiling Glare', 'Veiling Glare (베일링 글레어)') },
    { UNBLUR_GLOBAL_DIR: dir },
  )
  await $.session.start(start)
  for await (const _ of $.turn.step(step)) {
  }
  await $.prompt.submit({ text: '베일링 글레어를 줄여줘' })

  const ui = await $.ui.mount(BAND)
  expect(await ui.find({ type: 'Button', text: /Save/ })).toBeUndefined()
  expect(files[`${dir}/review.tsv`]).toBe(
    '2026-12-09\tCatchlight\tradar\n2026-12-09\tVeiling Glare (베일링 글레어)\tused\n',
  )
  expect(files[REVIEW]).toBeUndefined()
  await ui.unmount()
})

test('the band follows UNBLUR_LEVEL and hides on request', async ($, on) => {
  const { submitted } = world(on, {}, { UNBLUR_LEVEL: 'lite' })
  await $.session.start(start)

  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text', text: /unblur/ }))?.text).toMatch(
    /^unblur lite/,
  )
  await ui.press({ key: 'level' })
  expect(submitted).toEqual(['/unblur:unblur full'])
  expect((await ui.find({ type: 'Text', text: /unblur/ }))?.text).toMatch(
    /^unblur full/,
  )
  await ui.press({ key: 'hide' })
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await ui.unmount()
})

const PANE = {
  plugin: 'unblur',
  surface: 'desktop',
  component: 'Pane',
  requestId: 'unblur-glossary',
  props: {
    title: 'Unblur glossary',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const TERM_LINK = 'https://www.google.com/search?q=Veiling%20Glare'

test('pressing a term opens its card, and the card fills the prompt', async ($, on) => {
  const { submitted } = world(on, { [GLOBAL]: LEDGER })
  const filled: string[] = []
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  await $.session.start(start)
  for await (const _ of $.turn.step(step)) {
  }

  const ui = await $.ui.mount(PANE)
  expect((await ui.find({ type: 'Text', text: /new/ }))?.text).toBe(
    '○ 1 new · ◐ 0 reviewing · ● 0 settled',
  )
  expect((await ui.find({ type: 'Button', text: /Terms/ }))?.text).toBe(
    'Terms 1',
  )
  expect(await ui.find({ type: 'Button', text: /Use keyword/ })).toBeUndefined()

  await ui.press({ key: 'terms', link: { href: TERM_LINK } })
  await ui.press({ key: 'use' })
  expect(filled).toEqual(['veiling glare'])
  expect(submitted).toEqual([])

  await ui.press({ key: 'close' })
  expect(await ui.find({ type: 'Button', text: /Use keyword/ })).toBeUndefined()
  await ui.unmount()
})

test('radar, review and usage tabs each show their own state', async ($, on) => {
  const { submitted } = world(on, { [GLOBAL]: LEDGER })
  await $.session.start(start)
  for await (const _ of $.turn.step(step)) {
  }

  const ui = await $.ui.mount(PANE)
  await ui.press({ key: 'tab-radar' })
  expect((await ui.find({ type: 'Button', text: /Radar/ }))?.text).toBe(
    'Radar 1',
  )
  await ui.press({
    key: 'radar',
    link: { href: 'https://www.google.com/search?q=Catchlight' },
  })
  expect(await ui.find({ type: 'Button', text: /Go deeper/ })).toBeDefined()

  await ui.press({ key: 'tab-review' })
  expect(await ui.find({ type: 'Text', text: /First recall/ })).toBeDefined()
  expect(await ui.find({ type: 'Button', text: /Draft question/ })).toBeDefined()
  await ui.press({ key: 'quiz' })
  expect(submitted).toEqual(['/unblur:unblur-quiz'])

  await ui.press({ key: 'tab-usage' })
  expect((await ui.find({ type: 'Text', text: /tok/ }))?.text).toMatch(
    /^≈[\d.]+k? tok, \d+\.\d% of 2\.9k/,
  )
  await ui.unmount()
})
