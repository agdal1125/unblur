import { defineCheck } from 'orca/testing'

import type { UnblurSnapshot } from './protocol'

const EMPTY_SNAPSHOT: UnblurSnapshot = {
  today: '2026-12-13',
  workspaceName: 'unblur',
  workspacePath: '/tmp/unblur',
  hasProjectLedger: false,
  hasGlobalLedger: false,
  level: 'full',
  projectCount: 0,
  globalCount: 0,
  counts: { new: 0, reviewing: 0, settled: 0 },
  terms: [],
  radar: [],
  due: [],
  hasTerminalTarget: true,
  activeAgentTitle: 'Claude',
}

const POPULATED_SNAPSHOT: UnblurSnapshot = {
  today: '2026-12-13',
  workspaceName: 'unblur',
  workspacePath: '/tmp/unblur',
  hasProjectLedger: true,
  hasGlobalLedger: true,
  level: 'full',
  projectCount: 2,
  globalCount: 2,
  counts: { new: 1, reviewing: 1, settled: 1 },
  terms: [
    {
      domain: 'Game Feel',
      term: 'Coyote Time',
      symptom: 'Jump feels eaten right after leaving a ledge',
      built: '100ms post-ledge grace timer in PlayerController',
      keyword: 'Add 100ms coyote time to the jump controller',
      anchor: 'src/player/jump.ts',
      project: 'platformer',
      scope: 'project',
      status: 'settled',
      due: false,
    },
    {
      domain: 'Game Feel',
      term: 'Jump Buffering',
      symptom: 'Pressing jump right before landing gets ignored',
      built: '100ms pre-landing jump input queue',
      keyword: 'Add 100ms jump buffering on landing',
      anchor: 'src/player/jump.ts',
      project: 'platformer',
      scope: 'project',
      status: 'reviewing',
      due: true,
    },
    {
      domain: 'Cinematography',
      term: 'Veiling Glare',
      symptom: 'Washed-out sunlight haze',
      built: 'Added veiling glare lens artifact keywords',
      keyword: 'veiling glare, washed-out contrast',
      anchor: '',
      project: '(no project)',
      scope: 'global',
      status: 'new',
      due: true,
    },
  ],
  radar: [
    { term: 'Variable Jump Height', date: '2026-12-12' },
    { term: 'Catchlight', date: '2026-12-13' },
  ],
  due: [
    {
      domain: 'Game Feel',
      term: 'Jump Buffering',
      symptom: 'Pressing jump right before landing gets ignored',
      built: '100ms pre-landing jump input queue',
      keyword: 'Add 100ms jump buffering on landing',
      anchor: 'src/player/jump.ts',
      project: 'platformer',
      scope: 'project',
      status: 'reviewing',
      due: true,
    },
    {
      domain: 'Cinematography',
      term: 'Veiling Glare',
      symptom: 'Washed-out sunlight haze',
      built: 'Added veiling glare lens artifact keywords',
      keyword: 'veiling glare, washed-out contrast',
      anchor: '',
      project: '(no project)',
      scope: 'global',
      status: 'new',
      due: true,
    },
  ],
  hasTerminalTarget: true,
  activeAgentTitle: 'Claude',
}

export default defineCheck({
  empty: {
    requests: {
      'unblur.getState': EMPTY_SNAPSHOT,
      'unblur.refresh': EMPTY_SNAPSHOT,
    },
  },
  populated: {
    requests: {
      'unblur.getState': POPULATED_SNAPSHOT,
      'unblur.refresh': POPULATED_SNAPSHOT,
    },
  },
})
