import type { Ref } from 'react'
import { fundingNeeded, monthlyAmountForDate, monthsFunded, monthsToFund, shareFunded, shortfall } from '../../lib/arithmetic'
import { concerns } from '../../lib/dream-options'
import type { PlanState } from '../../lib/plan-state'
import { FigureField } from './FigureField'

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const dollarsAndCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

function formatMoney(value: number) {
  return (Number.isInteger(value) ? dollars : dollarsAndCents).format(value)
}

function scenario(plan: PlanState) {
  const { path, savings, businessMonths, openingCost, monthsUntil } = plan
  const monthlyCost = plan.location === 'elsewhere' ? plan.placeMonthlyCost : plan.monthlySpending
  if (!path || savings === undefined || monthlyCost === undefined) return
  if (path === 'business' && (businessMonths === undefined || openingCost === undefined)) return

  const months = monthsToFund(path, businessMonths)
  const costs = path === 'business' ? (openingCost ?? 0) : 0
  const gap = shortfall(monthlyCost, 0)
  const needed = fundingNeeded(costs, gap, months)

  return {
    needed,
    share: shareFunded(savings, needed),
    covered: monthsFunded(savings, costs, gap, months),
    monthly: monthsUntil === undefined ? undefined : monthlyAmountForDate(needed, savings, monthsUntil),
  }
}

function Result({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div className="dream-result">
      <dt>{label}</dt>
      <dd>
        <span className="dream-result-value">{value ?? '—'}</span>
        <span className="dream-source">Your figures</span>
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

  return (
    <div className="dream-reveal">
      <p className="eyebrow">A first look</p>
      <h2 ref={headingRef} tabIndex={-1}>What it could take</h2>
      <p className="dream-muted">These are scenarios, not predictions or advice.</p>
      <dl className="dream-results">
        <Result label="Funding needed" value={result && formatMoney(result.needed)} />
        <Result label="Share funded" value={result && `${result.share}%`} />
        <Result label="Months funded" value={result && String(result.covered)} />
        <Result label="Monthly amount for your timing" value={monthly == null ? undefined : formatMoney(monthly)} />
      </dl>
      {!result && <p className="dream-muted">Fill in the missing figures below to see this scenario.</p>}
      {result && monthly === undefined && <p className="dream-muted">Enter the months until you go to see a monthly amount.</p>}
      {monthly === null && <p className="dream-muted">Enter a future month to see a monthly amount.</p>}
      {monthly === 0 && <p className="dream-muted">Your savings already cover this scenario.</p>}
      <section className="dream-edit" aria-labelledby="dream-figures">
        <h3 id="dream-figures">Edit your figures</h3>
        <p className="dream-muted">Change any input to see the scenario update.</p>
        <div className="dream-fields">
          <FigureField label="Savings available to spend" value={plan.savings} onChange={savings => onChange({ savings })} />
          <FigureField label="Current monthly spending" value={plan.monthlySpending} onChange={monthlySpending => onChange({ monthlySpending })} />
          {plan.location === 'elsewhere' && (
            <FigureField label="What could it cost per month?" value={plan.placeMonthlyCost}
              onChange={placeMonthlyCost => onChange({ placeMonthlyCost })} />
          )}
          {plan.path === 'business' && (
            <>
              <FigureField label="Months before it pays you" kind="business-months" value={plan.businessMonths}
                onChange={businessMonths => onChange({ businessMonths })} />
              <FigureField label="Opening cost" value={plan.openingCost} onChange={openingCost => onChange({ openingCost })} />
            </>
          )}
          <FigureField label="Months until you go" kind="months" value={plan.monthsUntil} required={false}
            onChange={monthsUntil => onChange({ monthsUntil })} />
        </div>
      </section>
      {plan.concern && (
        <section className="dream-first-step" aria-labelledby="dream-first-step">
          <h3 id="dream-first-step" className="eyebrow">A small first step</h3>
          <p>{concerns[plan.concern].firstStep}</p>
        </section>
      )}
      <div className="dream-actions">
        <button type="button" className="dream-back" onClick={onBack}>Back</button>
      </div>
    </div>
  )
}
