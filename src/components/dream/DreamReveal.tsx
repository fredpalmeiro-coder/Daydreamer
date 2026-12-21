import type { Ref } from 'react'
import { Link } from '@tanstack/react-router'
import { places, sampleLabel, sampleSource } from '../../data/sample'
import { monthlyAmountForDate, monthsFunded, shareFunded } from '../../lib/arithmetic'
import { fundingUsesSample, getDreamFunding, getLivingCost, livingCostIsSample } from '../../lib/dream-funding'
import { concerns, timings } from '../../lib/dream-options'
import { formatMoney } from '../../lib/format-money'
import type { PlanState } from '../../lib/plan-state'
import { FigureField } from '../FigureField'
import { BusinessFields } from './BusinessFields'
import { PlaceScenarios } from './PlaceScenarios'

function scenario(plan: PlanState) {
  const { savings, monthsUntil } = plan
  const funding = getDreamFunding(plan)
  if (!funding || savings === undefined) return
  const { months, costs, gap, needed } = funding

  return {
    needed,
    months,
    share: shareFunded(savings, needed),
    covered: Math.min(months, monthsFunded(savings, costs, gap, months)),
    alreadyFunded: shareFunded(savings, needed) === 100 && monthlyAmountForDate(needed, savings, 0) === 0,
    monthly: monthsUntil === undefined ? undefined : monthlyAmountForDate(needed, savings, monthsUntil),
  }
}

function Result({ label, value, detail, sample }: { label: string; value: string | undefined; detail?: string; sample?: boolean }) {
  return (
    <div className="dream-result">
      <dt>{label}</dt>
      <dd>
        <span className="dream-result-value">{value ?? '—'}</span>
        {detail && <> <span>{detail}</span></>}
        <span className="figure-source">{sample ? sampleLabel : 'Your figures'}</span>
      </dd>
    </div>
  )
}

export function DreamReveal({
  plan,
  headingRef,
  onBack,
  onChange,
}: {
  plan: PlanState
  headingRef: Ref<HTMLHeadingElement>
  onBack: () => void
  onChange: (change: Partial<PlanState>) => void
}) {
  const result = scenario(plan)
  const monthly = result?.monthly
  const cost = getLivingCost(plan)
  const sample = fundingUsesSample(plan)

  return (
    <div className="dream-reveal">
      <p className="eyebrow">A first look</p>
      <h2 ref={headingRef} tabIndex={-1}>What it could take</h2>
      <p className="dream-muted">These are scenarios, not predictions or advice.</p>
      {plan.location === 'elsewhere' && plan.samplePlace && <PlaceScenarios plan={plan} onChange={onChange} />}
      <dl className="dream-results">
        <Result label="A month of that life" value={cost === undefined ? undefined : formatMoney(cost)}
          detail={plan.location === 'elsewhere' && plan.samplePlace ? plan.costLevel ?? 'Typical' : undefined} sample={livingCostIsSample(plan)} />
        <Result label="Months funded" value={result && String(result.covered)} detail={result && `of ${result.months} months`} sample={sample} />
        <Result label="Monthly amount for your timing" value={monthly == null ? undefined : formatMoney(monthly)}
          detail={result?.alreadyFunded ? 'Already funded' : plan.timing && plan.timing !== 'noDate' ? `To go ${timings[plan.timing].toLowerCase()}` : undefined} sample={sample} />
        <Result label="Share funded" value={result && `${result.share}%`} sample={sample} />
        <Result label="Funding needed" value={result && formatMoney(result.needed)} sample={sample} />
      </dl>
      {!result && <p className="dream-muted">Fill in the missing figures below to see this scenario.</p>}
      {result && !result.alreadyFunded && monthly === undefined && <p className="dream-muted">Enter the months until you go to see a monthly amount.</p>}
      {monthly === null && <p className="dream-muted">Enter a future month to see a monthly amount.</p>}
      {monthly === 0 && <p className="dream-muted">Your savings already cover this scenario.</p>}
      <section className="dream-edit" aria-labelledby="dream-figures">
        <h3 id="dream-figures">Edit your figures</h3>
        <p className="dream-muted">Change any input to see the scenario update.</p>
        <div className="dream-fields">
          <FigureField label="Savings available to spend" value={plan.savings} onChange={savings => onChange({ savings })} />
          <FigureField label="Current monthly spending" value={plan.monthlySpending} onChange={monthlySpending => onChange({ monthlySpending })} />
          {plan.location === 'elsewhere' && !plan.samplePlace && (
            <FigureField label="What could it cost per month?" value={plan.placeMonthlyCost}
              onChange={placeMonthlyCost => onChange({ placeMonthlyCost })} />
          )}
          {plan.path === 'business' && (
            <BusinessFields plan={plan} onChange={onChange} />
          )}
          <FigureField label="Months until you go" kind="months" value={plan.monthsUntil} required={false}
            onChange={monthsUntil => onChange({ monthsUntil })} />
        </div>
      </section>
      {plan.location === 'elsewhere' && (
        <section className="dream-first-step" aria-labelledby="dream-visa">
          <h3 id="dream-visa" className="eyebrow">Visa requirements</h3>
          <p>{plan.samplePlace ? places[plan.samplePlace].visa : 'No visa information for this place yet'}</p>
          {plan.samplePlace && <p className="figure-source">{sampleLabel} · {sampleSource}</p>}
        </section>
      )}
      {plan.concern && (
        <section className="dream-first-step" aria-labelledby="dream-first-step">
          <h3 id="dream-first-step" className="eyebrow">A small first step</h3>
          <p>{concerns[plan.concern].firstStep}</p>
        </section>
      )}
      <div className="dream-actions">
        <button type="button" className="dream-back" onClick={onBack}>Back</button>
        <Link className="dream-back" to="/your-journey">See your journey</Link>
        <Link className="button-primary" to="/my-money-plan">Plan the money</Link>
      </div>
    </div>
  )
}
