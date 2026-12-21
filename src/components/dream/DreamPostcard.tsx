import type { FundingPath } from '../../lib/arithmetic'
import type { Companion, Timing } from '../../lib/dream-options'
import type { PlanState } from '../../lib/plan-state'
import { Sky } from '../Sky'

const activities: Record<FundingPath, string> = {
  business: 'run your own business',
  'long-break': 'take a long break',
  'stop-working': 'stop working for good',
}
const company: Record<Companion, string> = {
  alone: 'on your own',
  partner: 'with your partner',
  family: 'with your family',
}
const timing: Record<Timing, string> = {
  withinYear: 'within a year',
  oneToThree: 'in one to three years',
  threeToFive: 'in three to five years',
  noDate: 'with no date set',
}

function sentence(plan: PlanState): string {
  if (!plan.path) return 'You could make room for a different life.'

  const location = plan.location === 'stay' ? 'where you are'
    : plan.location === 'elsewhere' && plan.placeName?.trim() ? `in ${plan.placeName.trim()}` : ''
  const base = [`You could ${activities[plan.path]}`, location].filter(Boolean).join(' ')
  return [
    base,
    plan.companion && company[plan.companion],
    plan.timing && timing[plan.timing],
  ].filter(Boolean).join(', ') + '.'
}

export function DreamPostcard({ plan }: { plan: PlanState }) {
  return (
    <aside className="dream-postcard" aria-label="Your dream postcard">
      <Sky crop="center" />
      <div className="dream-postcard-copy">
        <h2 className="eyebrow">Your dream postcard</h2>
        <p>{sentence(plan)}</p>
      </div>
    </aside>
  )
}
