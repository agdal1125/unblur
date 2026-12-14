import {
  Badge,
  Button,
  Callout,
  Card,
  Code,
  EmptyState,
  Heading,
  IconButton,
  Input,
  KeyValue,
  List,
  ListItem,
  Progress,
  Row,
  Select,
  Separator,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Text,
  atom,
  on,
  plugin,
  read,
  set,
  shell,
  type KeyValueItem,
  type PanelContext,
  type Tone,
} from 'orca'

import { MARK, reviewQueue, studyPlan, filterTerms, groupByDomain, searchUrlForTerm, termKey } from './core'
import type { ActionResult, EnrichedTerm, Level, UnblurSnapshot } from './protocol'

const snapshot = atom<UnblurSnapshot | null>('unblur.snapshot', null)
const loading = atom('unblur.loading', true)
const error = atom<string | null>('unblur.error', null)
const activeTab = atom<'terms' | 'radar' | 'review'>('unblur.tab', 'terms')
const limit = atom('unblur.limit', 40)
const query = atom('unblur.query', '')
const selectedTerm = atom('unblur.selected', '')
const feedback = atom<ActionResult | null>('unblur.feedback', null)

const LEVEL_OPTIONS = [
  { value: 'lite', label: 'lite' },
  { value: 'full', label: 'full' },
  { value: 'deep', label: 'deep' },
  { value: 'off', label: 'off' },
] as const

const STATUS_TONE: Record<EnrichedTerm['status'], Tone> = {
  new: 'neutral',
  reviewing: 'warning',
  settled: 'success',
}

async function loadState(method: 'unblur.getState' | 'unblur.refresh' = 'unblur.getState') {
  set(error, null)
  try {
    const next = await plugin.request(method)
    set(snapshot, next)
  } catch (err) {
    set(error, err instanceof Error ? err.message : 'Could not load Unblur glossary.')
  } finally {
    set(loading, false)
  }
}

async function runPrompt(text: string, enter = true) {
  try {
    const result = await plugin.request('unblur.sendPrompt', { text, enter })
    set(feedback, result)
  } catch (err) {
    set(feedback, {
      ok: false,
      message: err instanceof Error ? err.message : 'Could not send prompt.',
      fallbackText: text,
    })
  }
}

async function changeLevel(nextLevel: Level) {
  try {
    const result = await plugin.request('unblur.setLevel', {
      level: nextLevel,
      sendToChat: false,
    })
    if (result.snapshot) set(snapshot, result.snapshot)
    set(feedback, {
      ok: true,
      message: `Default level set to ${nextLevel}. In an active chat, run /unblur ${nextLevel} to apply immediately.`,
    })
  } catch (err) {
    set(feedback, {
      ok: false,
      message: err instanceof Error ? err.message : 'Could not update level.',
    })
  }
}

async function openGlossary() {
  try {
    const result = await plugin.request('unblur.openGlossary')
    set(feedback, result)
  } catch (err) {
    set(feedback, {
      ok: false,
      message: err instanceof Error ? err.message : 'Could not open GLOSSARY.md.',
    })
  }
}

export function setup(ctx: PanelContext): void {
  ctx.subscriptions.push(
    plugin.on('unblur.state', (next) => {
      set(snapshot, next)
      set(loading, false)
      set(error, null)
    }),
    on('workspace.changed', () => {
      set(query, '')
      set(selectedTerm, '')
      set(feedback, null)
      set(limit, 40)
      void loadState('unblur.refresh')
    })
  )
  void loadState('unblur.getState')
}

function renderTermCard(term: EnrichedTerm) {
  const details: KeyValueItem[] = []
  if (term.uses) details.push({ label: 'Used', value: term.uses + ' prompts · last ' + term.lastUsed })
  if (term.lastQuiz) details.push({ label: 'Quiz', value: (term.missed ? 'Missed' : 'Passed') + ' · ' + term.lastQuiz })
  if (term.symptom) details.push({ label: 'Asked', value: `"${term.symptom}"` })
  if (term.built) details.push({ label: 'Built', value: term.built })
  if (term.keyword) details.push({ label: 'Next time', value: term.keyword, code: true })
  if (term.anchor) details.push({ label: 'Code', value: term.anchor, code: true })

  const subtitle = [
    `${MARK[term.status]} ${term.status}`,
    term.domain,
    term.project || (term.scope === 'project' ? 'this workspace' : 'global'),
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Card title={term.term} description={subtitle}>
      <Stack gap="sm">
        {details.length > 0 && <KeyValue label="Term details" items={details} />}
        <Row gap="xs" wrap>
          <Button
            key="use-keyword"
            variant="solid"
            tone="accent"
            size="sm"
            onPress={() => void runPrompt(term.keyword || term.term, false)}
          >
            Use keyword
          </Button>
          <Button
            key="go-deeper"
            variant="outline"
            size="sm"
            onPress={() => void runPrompt(`go deeper on ${term.term}`, false)}
          >
            Draft deep dive
          </Button>
          <Button
            key="web-search"
            variant="ghost"
            size="sm"
            icon="open-external"
            onPress={() => void shell.openExternal(searchUrlForTerm(term.term))}
          >
            Search
          </Button>
          <Button
            key="close-card"
            variant="ghost"
            size="sm"
            onPress={() => set(selectedTerm, '')}
          >
            Close
          </Button>
        </Row>
      </Stack>
    </Card>
  )
}

export default function UnblurPanel() {
  const data = read(snapshot)
  const isLoading = read(loading)
  const loadError = read(error)
  const tab = read(activeTab)
  const filter = read(query)
  const picked = read(selectedTerm)
  const notice = read(feedback)

  if (isLoading && !data) {
    return (
      <Stack gap="md">
        <Heading level={2}>Unblur</Heading>
        <Skeleton shape="text" lines={3} label="Loading glossary" />
        <Skeleton shape="block" label="Loading terms" />
      </Stack>
    )
  }

  if (loadError && !data) {
    return (
      <Stack gap="md">
        <Callout tone="danger" title="Could not load Unblur" icon="error">
          <Text size="sm">{loadError}</Text>
        </Callout>
        <Button variant="outline" icon="refresh" onPress={() => void loadState('unblur.refresh')}>
          Retry
        </Button>
      </Stack>
    )
  }

  if (!data) {
    return <EmptyState title="Unblur" description="No glossary data loaded yet." icon="book" />
  }

  const filtered = tab === 'terms' ? filterTerms(data.terms, filter) : []
  const visible = read(limit)
  const groups = groupByDomain(filtered.slice(0, visible))
  const due = tab === 'review' ? reviewQueue(data.terms) : []
  const { interests, next } = tab === 'review'
    ? studyPlan(data.terms, due, data.radar)
    : { interests: [], next: null }
  const openTerm = picked
    ? data.terms.find((t) => termKey(t.term) === termKey(picked))
    : undefined
  const openRadar = picked
    ? data.radar.find((r) => termKey(r.term) === termKey(picked))
    : undefined
  const settledPct =
    data.terms.length > 0 ? Math.round((data.counts.settled / data.terms.length) * 100) : 0

  return (
    <Stack gap="md">
      <Row justify="between" align="center" gap="xs">
        <Row align="center" gap="xs">
          <Heading level={2}>Unblur</Heading>
          <Badge tone="neutral">{`${data.terms.length} terms`}</Badge>
        </Row>
        <Row gap="xs">
          <IconButton
            key="open-glossary"
            icon="file-text"
            label="Open GLOSSARY.md"
            variant="ghost"
            size="sm"
            onPress={() => void openGlossary()}
          />
          <IconButton
            key="refresh"
            icon="refresh"
            label="Refresh glossary"
            variant="ghost"
            size="sm"
            onPress={() => void loadState('unblur.refresh')}
          />
        </Row>
      </Row>

      <Row gap="xs" align="center" wrap>
        <Badge tone={STATUS_TONE.new}>{`○ ${data.counts.new} new`}</Badge>
        <Badge tone={STATUS_TONE.reviewing}>{`◐ ${data.counts.reviewing} reviewing`}</Badge>
        <Badge tone={STATUS_TONE.settled}>{`● ${data.counts.settled} settled`}</Badge>
      </Row>

      <Row gap="xs" align="center" wrap>
        <Select
          label="Unblur level"
          labelHidden
          value={data.level}
          options={LEVEL_OPTIONS}
          onChange={(val) => void changeLevel(val as Level)}
        />
        <Button
          key="extract-terms"
          variant="outline"
          size="sm"
          icon="book"
          onPress={() => void runPrompt('/glossary', true)}
        >
          /glossary
        </Button>
        <Button
          key="start-quiz"
          variant="outline"
          size="sm"
          icon="lightbulb"
          onPress={() => void runPrompt('/unblur-quiz', true)}
        >
          Quiz
        </Button>
      </Row>

      {notice && (
        <Callout tone={notice.ok ? 'success' : 'warning'} title={notice.ok ? 'Done' : 'Chat command'}>
          <Stack gap="xs">
            <Text size="sm">{notice.message}</Text>
            {notice.fallbackText && <Code block>{notice.fallbackText}</Code>}
            <Row justify="end">
              <Button
                key="dismiss-notice"
                variant="ghost"
                size="xs"
                onPress={() => set(feedback, null)}
              >
                Dismiss
              </Button>
            </Row>
          </Stack>
        </Callout>
      )}

      <Separator />

      <Tabs
        label="Unblur sections"
        value={tab}
        onChange={(next) => {
          set(limit, 40)
          set(activeTab, next as 'terms' | 'radar' | 'review')
          set(selectedTerm, '')
        }}
      >
        <Tab value="terms" label={`Terms ${data.terms.length}`} icon="book">
          <Stack gap="sm">
            {data.terms.length > 0 && (
              <Input
                label="Filter terms"
                labelHidden
                type="search"
                placeholder="Search terms, files, is:used or is:due"
                value={filter}
                onChange={(val) => {
                  set(query, val)
                  set(limit, 40)
                  set(selectedTerm, '')
                }}
              />
            )}

            {openTerm && renderTermCard(openTerm)}
            {filtered.length > visible && (
              <Button key="more-terms" size="sm" onPress={() => set(limit, visible + 40)}>
                {`Show more · ${visible} of ${filtered.length}`}
              </Button>
            )}

            {data.terms.length === 0 ? (
              <EmptyState
                title="No terms saved yet"
                description="Build normally in Orca chat, then run /glossary to save the concepts this session named."
                icon="book"
              >
                <Button
                  key="empty-glossary"
                  variant="solid"
                  tone="accent"
                  size="sm"
                  onPress={() => void runPrompt('/glossary', true)}
                >
                  Run /glossary
                </Button>
              </EmptyState>
            ) : filtered.length === 0 ? (
              <Text muted size="sm">{`No term matches "${filter}".`}</Text>
            ) : (
              <Stack gap="sm">
                {groups.map(([domain, list]) => (
                  <Stack key={domain} gap="xs">
                    <Text size="xs" weight="semibold" muted>
                      {`${domain} (${list.length})`}
                    </Text>
                    <List label={domain}>
                      {list.map((term) => (
                        <ListItem
                          key={`term-${term.term}`}
                          title={`${MARK[term.status]} ${term.term}`}
                          description={term.keyword || term.symptom || term.built || undefined}
                          current={openTerm?.term === term.term}
                          onPress={() =>
                            set(selectedTerm, openTerm?.term === term.term ? '' : term.term)
                          }
                        />
                      ))}
                    </List>
                  </Stack>
                ))}
              </Stack>
            )}
          </Stack>
        </Tab>

        <Tab value="radar" label={`Radar ${data.radar.length}`} icon="flag">
          <Stack gap="sm">
            <Text muted size="sm">
              Next bottlenecks Radar named that you have not unlocked in a glossary yet.
            </Text>

            {data.radar.length > visible && (
              <Button key="more-radar" size="sm" onPress={() => set(limit, visible + 40)}>
                Show more Radar terms
              </Button>
            )}
            {openRadar && (
              <Card
                title={openRadar.term}
                description={`Flagged ${openRadar.date} · Not in your glossary yet`}
              >
                <Row gap="xs" wrap>
                  <Button
                    key="radar-deeper"
                    variant="solid"
                    tone="accent"
                    size="sm"
                    onPress={() => void runPrompt(`go deeper on ${openRadar.term}`, false)}
                  >
                    Draft deep dive
                  </Button>
                  <Button
                    key="radar-search"
                    variant="ghost"
                    size="sm"
                    icon="open-external"
                    onPress={() => void shell.openExternal(searchUrlForTerm(openRadar.term))}
                  >
                    Search
                  </Button>
                  <Button
                    key="radar-close"
                    variant="ghost"
                    size="sm"
                    onPress={() => set(selectedTerm, '')}
                  >
                    Close
                  </Button>
                </Row>
              </Card>
            )}

            {data.radar.length === 0 ? (
              <EmptyState
                title="Nothing waiting"
                description="Upcoming domain bottlenecks flagged by Radar appear here until unlocked."
                icon="flag"
              />
            ) : (
              <List label="Radar backlog">
                {data.radar.slice(0, visible).map((item) => (
                  <ListItem
                    key={`radar-${item.term}`}
                    title={item.term}
                    description={`Flagged ${item.date}`}
                    icon="flag"
                    current={openRadar?.term === item.term}
                    onPress={() =>
                      set(selectedTerm, openRadar?.term === item.term ? '' : item.term)
                    }
                  />
                ))}
              </List>
            )}
          </Stack>
        </Tab>

        <Tab value="review" label={`Review ${data.dueCount}`} icon="lightbulb">
          <Stack gap="sm">
            {interests.length > 0 && (
              <Stack gap="xs">
                <Text weight="semibold">Interest areas</Text>
                <List label="Interest areas">
                  {interests.map(item => (
                    <ListItem
                      key={item.domain}
                      title={item.domain}
                      description={item.saved + ' saved · ' + item.reused + ' reused'}
                      onPress={() => {
                        set(query, item.domain)
                        set(selectedTerm, '')
                        set(activeTab, 'terms')
                      }}
                    />
                  ))}
                </List>
              </Stack>
            )}
            {next && (
              <Callout tone="neutral" title={'Study next · ' + next.reason}>
                <Stack gap="xs">
                  <Text size="sm">{next.task}</Text>
                  <Button key="study-next" size="sm" onPress={() => void runPrompt(next.task, false)}>
                    Draft question
                  </Button>
                </Stack>
              </Callout>
            )}
            <Progress
              label={`${data.counts.settled} of ${data.terms.length} settled (${settledPct}%)`}
              value={settledPct}
            />
            <Text muted size="xs">
              Settled terms are ones you typed unprompted in 2+ prompts. Quizzed terms return after
              1, 3, 7, 14, then 30 days.
            </Text>

            {due.length === 0 ? (
              <EmptyState
                title="Nothing due"
                description="All active terms are up to date."
                icon="check"
              />
            ) : (
              <Stack gap="sm">
                <Button
                  key="quiz-due"
                  variant="solid"
                  tone="accent"
                  size="sm"
                  icon="lightbulb"
                  onPress={() => void runPrompt('/unblur-quiz', true)}
                >
                  {`Quiz me on ${Math.min(3, due.length)} of ${due.length} due`}
                </Button>
                {due.length > visible && (
                  <Button key="more-due" size="sm" onPress={() => set(limit, visible + 40)}>
                    Show more due terms
                  </Button>
                )}
                <List label="Due terms">
                  {due.slice(0, visible).map((term) => (
                    <ListItem
                      key={`due-${term.term}`}
                      title={`${MARK[term.status]} ${term.term}`}
                      description={term.domain || undefined}
                      onPress={() => {
                        set(activeTab, 'terms')
                        set(query, '')
                        set(selectedTerm, term.term)
                      }}
                    />
                  ))}
                </List>
              </Stack>
            )}
          </Stack>
        </Tab>
      </Tabs>
    </Stack>
  )
}
