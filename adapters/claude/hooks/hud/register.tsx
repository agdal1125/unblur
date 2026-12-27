import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Ledger, ReviewEvent, Tab } from '../../types'

import {
  LEVELS,
  NO_USAGE,
  addUsage,
  compact,
  extractNotes,
  isSkillTurn,
  mergeLedgers,
  parseLedger,
  parseReview,
  radarBacklog,
  reviewLine,
  sharePercent,
  bar,
  filterTerms,
  linkOfTerm,
  reviewTerms, reviewQueue, studyPlan, knownContext, heldNames,
  termCard,
  termList,
  termOfLink,
  stepUsage,
  termKey,
  termsUsedIn,
  toLevel,
  unblurTokens,
} from './core'
import type { StepUsage } from './core'

const PANE = 'unblur-glossary'
const PANE_TITLE = 'Unblur glossary'
const PROJECT_LEDGER = 'GLOSSARY.md'
// The suffix changed with the unit: totals stored in raw tokens are left behind.
const LIFETIME_KEY = 'usage-lifetime-priced'
const NO_LEDGER: Ledger = { project: [], global: [], events: [] }
const TABS: readonly Tab[] = ['terms', 'radar', 'review', 'usage']
// A prompt a person wrote, from the terminal, an app or an SDK host.
const TYPED_ORIGINS = ['composer', 'bridge', 'sdk']
const LIST_CAP = 80

const level = atom({ plugin: 'unblur', key: 'level' } as const, 'full')
const ledger = atom({ plugin: 'unblur', key: 'ledger' } as const, NO_LEDGER)
const pending = atom({ plugin: 'unblur', key: 'pending' } as const, [])
const usage = atom({ plugin: 'unblur', key: 'usage' } as const, NO_USAGE)
const lifetime = atom({ plugin: 'unblur', key: 'lifetime' } as const, NO_USAGE)
const isHidden = atom({ plugin: 'unblur', key: 'isHidden' } as const, false)
const tab = atom({ plugin: 'unblur', key: 'tab' } as const, 'terms')
const selected = atom({ plugin: 'unblur', key: 'selected' } as const, '')
const query = atom({ plugin: 'unblur', key: 'query' } as const, '')

let globalDir = ''
let ruleTokens = 0
let isSkill = false

async function readOr($: EngineInterface, path: string): Promise<string> {
  return (await $.fs.exists(path)) ? await $.fs.read(path) : ''
}

async function today($: EngineInterface): Promise<string> {
  return new Date(await $.clock.now()).toISOString().slice(0, 10)
}

async function loadLedger($: EngineInterface): Promise<Ledger> {
  const next: Ledger = {
    project: parseLedger(await readOr($, PROJECT_LEDGER)),
    global: parseLedger(await readOr($, `${globalDir}/GLOSSARY.md`)),
    events: parseReview(await readOr($, `${globalDir}/review.tsv`)),
  }
  const held = heldNames([...next.project, ...next.global])
  await update($, ledger, () => next)
  await update($, pending, list => list.filter(term => !held.has(termKey(term))))

  return next
}

async function logEvents(
  $: EngineInterface,
  events: ReviewEvent[],
): Promise<void> {
  if (events.length === 0 || globalDir === '') {
    return
  }

  const path = `${globalDir}/review.tsv`
  const previous = await readOr($, path)
  const separator = previous && !previous.endsWith('\n') ? '\n' : ''
  await $.fs.write(path, previous + separator + events.map(reviewLine).join(''))
  await update($, ledger, held => ({
    ...held,
    events: [...held.events, ...events],
  }))
}

async function observeCommand(
  $: EngineInterface,
  name: string,
  args: string,
): Promise<void> {
  isSkill = isSkillTurn(name, '')
  const asked = toLevel(args)

  if (name.split(':').at(-1) === 'unblur' && asked !== null) {
    await update($, level, () => asked)
  }
}

// The mod's own command does not pass its own `command.run` hook, so the
// press marks the turn as a skill's itself.
async function runSkill(
  $: EngineInterface,
  command: string,
  args?: string,
): Promise<void> {
  isSkill = true
  await $.command.run({ command, ...(args === undefined ? {} : { args }) })
}

async function observePrompt(
  $: EngineInterface,
  command: { name: string; args: string } | undefined,
  text: string,
  origin: string,
): Promise<void> {
  if (command !== undefined) {
    return observeCommand($, command.name, command.args)
  }

  isSkill = isSkillTurn(undefined, text)

  if (!isSkill && TYPED_ORIGINS.includes(origin) && await read($, level) !== 'off') {
    const held = await read($, ledger)
    const date = await today($)
    await logEvents(
      $,
      termsUsedIn(text, mergeLedgers(held.project, held.global)).map(term => ({
        date,
        term,
        kind: 'used' as const,
      })),
    )
  }
}

async function observeStep(
  $: EngineInterface,
  step: { answer: string; usage: StepUsage },
  isMain: boolean,
): Promise<void> {
  const counted = stepUsage({
    usage: step.usage,
    answer: isMain ? step.answer : '',
    ruleTokens: isMain && (await read($, level)) !== 'off' ? ruleTokens : 0,
    isSkill: isMain && isSkill,
  })
  await update($, usage, held => addUsage(held, counted))
  await update($, lifetime, held => addUsage(held, counted))

  if (!isMain || await read($, level) === 'off') {
    return
  }

  const notes = extractNotes(step.answer)
  const held = await read($, ledger)
  const known = heldNames([...held.project, ...held.global])
  const isNew = (term: string) => !known.has(termKey(term))
  await update($, pending, list => [
    ...new Set([...list, ...notes.unblurred.filter(isNew)]),
  ])

  const logged = new Set(
    held.events
      .filter(event => event.kind === 'radar')
      .map(event => termKey(event.term)),
  )
  const date = await today($)
  await logEvents(
    $,
    notes.radar
      .filter(term => isNew(term) && !logged.has(termKey(term)))
      .map(term => ({ date, term, kind: 'radar' as const })),
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE')) ?? ''
    globalDir = (await $.env.get('UNBLUR_GLOBAL_DIR'))?.trim() ||
      (home && `${home.replace(/[\\/]+$/, '')}/.claude/unblur`)
    const rule = await readOr($, `${$.plugin.root}/rules/AGENTS.md`)
    ruleTokens = Math.ceil(rule.replace(/^---[\s\S]*?---\s*/, '').length / 4)

    const fromEnv = toLevel(await $.env.get('UNBLUR_LEVEL')) ?? 'full'
    await update($, level, () => fromEnv)
    const stored = await $.store.get(LIFETIME_KEY)
    await update($, lifetime, () => ({ ...NO_USAGE, ...(stored as object) }))
    const known = await loadLedger($)
    // The SessionStart hook also injects the names of the saved terms.
    const names = knownContext(known.project, known.global, known.events, await today($))
    ruleTokens += Math.ceil(names.length / 4)
    if (fromEnv === 'off') ruleTokens = 0
    await $.command.register({
      name: 'unblur-panel',
      description: 'Open the Unblur glossary, radar, review and usage pane',
    })

    return next(e)
  })

  on('command.run', async ($, e, next) => {
    await observeCommand($, e.command, e.args).catch(() => {})

    return next(e)
  })

  on('command.run', { command: 'unblur-panel' }, async ($, e) => {
    if (e.args?.trim() === 'study') await update($, tab, () => 'review')
    await $.ui.open({ id: PANE, title: PANE_TITLE })

    return { text: 'Unblur glossary pane opened.' }
  })

  on('prompt.submit', async ($, e, next) => {
    if (e.isMeta) {
      return next(e)
    }

    await observePrompt(
      $,
      e.command,
      e.text,
      e.origin?.kind ?? 'composer',
    ).catch(() => {})

    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const step = yield* next(e)

    if (step.usage !== null) {
      await observeStep(
        $,
        { answer: step.answer, usage: step.usage },
        e.agentId === undefined,
      ).catch(() => {})
    }

    return step
  })

  on('turn.complete', async ($, e, next) => {
    await loadLedger($).catch(() => {})
    await $.store.set(LIFETIME_KEY, await read($, lifetime)).catch(() => {})

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await read($, isHidden))) {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)
    const now = await read($, level)
    const held = await read($, ledger)
    const terms = mergeLedgers(held.project, held.global)
    const fresh = await read($, pending)
    const spent = await read($, usage)
    const due = reviewTerms(terms, held.events, await today($)).filter(t => t.due).length
    const nextLevel = LEVELS[(LEVELS.indexOf(now) + 1) % LEVELS.length] ?? 'full'

    return (
      <Box alignItems="center" gap={1} flexWrap="wrap">
        <Text dimColor wrap="truncate-end">
          unblur {now} · {terms.length} terms · {due} due · ≈
          {compact(unblurTokens(spent))} tok ({sharePercent(spent)})
        </Text>
        {fresh.length > 0 && (
          <Button
            key="save"
            label={`Save ${fresh.length} new`}
            onPress={() => runSkill($, 'unblur:glossary')}
          />
        )}
        <Button
          key="level"
          label={`→ ${nextLevel}`}
          onPress={async () => {
            await update($, level, () => nextLevel)
            await runSkill($, 'unblur:unblur', nextLevel)
          }}
        />
        <Button
          key="pane"
          label="Glossary"
          onPress={() => $.ui.open({ id: PANE, title: PANE_TITLE })}
        />
        <Button
          key="hide"
          label="Hide"
          onPress={() => update($, isHidden, () => true)}
        />
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Input, Markdown, Text } = $.ui.resolve(e)
    const shown = await read($, tab)
    const picked = await read($, selected)
    const filter = await read($, query)
    const held = await read($, ledger)
    const terms = reviewTerms(mergeLedgers(held.project, held.global), held.events, await today($))
    const backlog = radarBacklog(held.events, terms)
    const due = reviewQueue(terms)
    const plan = studyPlan(terms, due, backlog.map(term => ({ term, date: '' })))
    const counts = { new: 0, reviewing: 0, settled: 0 }
    for (const term of terms) counts[term.status]++
    const tabLabel: Record<Tab, string> = {
      terms: `Terms ${terms.length}`,
      radar: `Radar ${backlog.length}`,
      review: `Review ${due.length}`,
      usage: 'Usage',
    }
    const pick = (link: { href: string }) =>
      update($, selected, () => termOfLink(link.href))
    const deeper = (term: string) => (
      <Button
        key="deeper"
        label="Go deeper"
        onPress={() => $.prompt.submit({ text: `go deeper on ${term}` })}
      />
    )
    const close = (
      <Button key="close" label="Close" onPress={() => update($, selected, () => '')} />
    )

    const termsTab = () => {
      const matches = filterTerms(terms, filter)
      const open = matches.find(term => termKey(term.term) === termKey(picked))

      return (
        <Box flexDirection="column" gap={1}>
          {terms.length > 0 && (
            <Input
              key="filter"
              placeholder="Search terms, files, is:used or is:due"
              value={filter}
              onInput={value => update($, query, () => value)}
              onSubmit={value => update($, query, () => value)}
            />
          )}
          {open !== undefined && (
            <Box flexDirection="column" gap={1} paddingLeft={1}>
              <Markdown text={termCard(open, open.status)} />
              {open.uses > 0 && <Text dimColor>Used in {open.uses} prompts · last {open.lastUsed}</Text>}
              {open.lastQuiz && <Text dimColor>{open.missed ? 'Missed' : 'Passed'} · {open.lastQuiz}</Text>}
              <Box gap={1}>
                <Button
                  key="use"
                  label="Use keyword"
                  variant="primary"
                  onPress={() =>
                    $.prompt.fill({ text: open.keyword || open.term })
                  }
                />
                {deeper(open.term)}
                {close}
              </Box>
            </Box>
          )}
          {terms.length === 0 ? (
            <Markdown
              dimColor
              text={
                'No terms yet.\n\nWork as usual, then run `/glossary` to save the terms a session named.'
              }
            />
          ) : matches.length === 0 ? (
            <Text dimColor>No term matches “{filter}”.</Text>
          ) : (
            <Markdown
              key="terms"
              text={termList(matches.slice(0, LIST_CAP), held.events)}
              onLinkPress={pick}
            />
          )}
          {matches.length > LIST_CAP && (
            <Text dimColor>
              {matches.length - LIST_CAP} more. Filter to narrow the list.
            </Text>
          )}
        </Box>
      )
    }

    const radarTab = () => {
      const open = backlog.find(term => termKey(term) === termKey(picked))

      return (
        <Box flexDirection="column" gap={1}>
          <Text dimColor>
            Next bottlenecks Radar named that you have not unlocked yet.
          </Text>
          {open !== undefined && (
            <Box flexDirection="column" gap={1} paddingLeft={1}>
              <Markdown text={`### ${open}\nFlagged by Radar. Not in your glossary yet.`} />
              <Box gap={1}>
                {deeper(open)}
                {close}
              </Box>
            </Box>
          )}
          {backlog.length === 0 ? (
            <Text dimColor>Nothing waiting.</Text>
          ) : (
            <Markdown
              key="radar"
              text={backlog
                .slice(0, LIST_CAP)
                .map(term => `- [${term}](${linkOfTerm(term)})`)
                .join('\n')}
              onLinkPress={pick}
            />
          )}
        </Box>
      )
    }

    const reviewTab = () => (
      <Box flexDirection="column" gap={1}>
        {plan.interests.map(item => (
          <Text key={item.domain}>{item.domain} · {item.saved} saved · {item.reused} reused</Text>
        ))}
        {plan.next && (
          <Box flexDirection="column">
            <Text>{plan.next.reason} · {plan.next.task}</Text>
            <Button key="draft-study" label="Draft question"
              onPress={() => $.prompt.fill({ text: plan.next?.task ?? '' })} />
          </Box>
        )}
        <Text mono>{bar(counts.settled, terms.length)}</Text>
        <Text dimColor>
          {counts.settled} of {terms.length} settled: you typed them yourself
          in two or more prompts.
        </Text>
        {due.length === 0 ? (
          <Text dimColor>
            Nothing due. Quizzed terms come back after 1, 3, 7, 14, then 30
            days.
          </Text>
        ) : (
          <Box flexDirection="column" gap={1}>
            <Box>
              <Button
                key="quiz"
                label={`Quiz me on ${Math.min(3, due.length)} of ${due.length} due`}
                variant="primary"
                onPress={() => runSkill($, 'unblur:unblur-quiz')}
              />
            </Box>
            <Markdown
              text={due
                .slice(0, LIST_CAP)
                .map(term => `- ${term.term}`)
                .join('\n')}
            />
          </Box>
        )}
      </Box>
    )

    const usageTab = async () => {
      const scopes = [
        ['This session', await read($, usage)],
        ['All sessions', await read($, lifetime)],
      ] as const

      return (
        <Box flexDirection="column" gap={1}>
          {scopes.map(([name, spent]) => (
            <Box flexDirection="column">
              <Text weight="semibold">{name}</Text>
              <Text>
                ≈{compact(unblurTokens(spent))} tok, {sharePercent(spent)} of{' '}
                {compact(spent.session)}
              </Text>
              {(
                [
                  ['rule block', spent.fixed],
                  ['notes', spent.notes],
                  ['skills', spent.skills],
                ] as const
              ).map(([part, tokens]) => (
                <Text mono dimColor>
                  {bar(tokens, unblurTokens(spent))} {part} {compact(tokens)}
                </Text>
              ))}
            </Box>
          ))}
          <Text dimColor>
            Input-token equivalents by price: cached input ×0.1, output ×5.
            Estimates, not the bill.
          </Text>
        </Box>
      )
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Text dimColor>
          ○ {counts.new} new · ◐ {counts.reviewing} reviewing · ●{' '}
          {counts.settled} settled
        </Text>
        <Box gap={1} flexWrap="wrap">
          {TABS.map(name => (
            <Button
              key={`tab-${name}`}
              label={tabLabel[name]}
              variant={name === shown ? 'primary' : 'secondary'}
              onPress={async () => {
                await update($, tab, () => name)
                await update($, selected, () => '')
              }}
            />
          ))}
        </Box>
        {shown === 'terms' && termsTab()}
        {shown === 'radar' && radarTab()}
        {shown === 'review' && reviewTab()}
        {shown === 'usage' && (await usageTab())}
      </Box>
    )
  })
}
