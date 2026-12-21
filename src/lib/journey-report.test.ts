import { expect, test } from 'vitest'
import { makeJourneyReport } from './journey-report'
import type { PlanState } from './plan-state'

const basePlan = {
  path: 'long-break', location: 'stay', monthlySpending: 1000, savings: 4000, monthlyContribution: 1000, annualInflationPct: 0,
} satisfies PlanState
const today = new Date(2026, 0, 10)

test('labels preset weights and annual returns independently', () => {
  const method = makeJourneyReport({
    ...basePlan, mix: 'Balanced', returnEdits: { savings: 0, index: null },
  }, today)?.sections.method

  expect(method).toEqual(expect.arrayContaining([
    { label: 'Savings account mix', text: '20%', source: 'Sample, not checked' },
    { label: 'Savings account annual return', text: '0%', source: 'Your figures' },
    { label: 'Bonds annual return', text: '4.8%', source: 'Sample, not checked' },
    { label: 'Index funds annual return', text: 'Not entered', source: undefined },
  ]))
})
