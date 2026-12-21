import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { FigureField } from '../components/FigureField'
import { Arrow, HorizonMark } from '../components/icons'
import { BalanceChart } from '../components/money-plan/BalanceChart'
import { fundingMonth, MAX_PROJECTION_MONTHS, projectBalances } from '../lib/arithmetic'
import { getDreamFunding } from '../lib/dream-funding'
import type { PlanState } from '../lib/plan-state'
import { usePlan } from '../lib/plan-store'
import '../components/money-plan/money-plan.css'

const calendar = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })

function project(plan: PlanState, target: number | undefined) {
  const { savings, monthlyContribution, annualReturnPct, annualInflationPct } = plan
  if (target === undefined || savings === undefined || monthlyContribution === undefined ||
    annualReturnPct === undefined || annualInflationPct === undefined) return

  const inputs = {
    savings,
    monthlyContribution,
    annualReturn: annualReturnPct / 100,
    annualInflation: annualInflationPct / 100,
    target,
  }
  const month = fundingMonth(inputs)
  const duration = month === null ? MAX_PROJECTION_MONTHS : Math.min(MAX_PROJECTION_MONTHS, Math.max(12, Math.ceil(month * 1.25)))
  return { month, points: projectBalances(inputs, duration) }
}

function FundingDate({ month, today }: { month: number | null; today: Date }) {
  const date = month === null ? undefined : new Date(today.getFullYear(), today.getMonth() + month, 1)

  return (
    <div className="plan-date">
      <span className="plan-date-icon"><HorizonMark /></span>
      <div>
        <p className="eyebrow">Funding date</p>
        <p className="plan-date-value">
          {month === null ? 'Not reached within 50 years with these figures.' :
            month === 0 ? 'You could meet the target now.' : `You could meet the target in ${month} ${month === 1 ? 'month' : 'months'}.`}
        </p>
        {date && <p className="plan-muted">{calendar.format(date)}</p>}
        <p className="figure-source">Your figures</p>
      </div>
    </div>
  )
}

export function MyMoneyPlan() {
  const { plan, setPlan } = usePlan()
  const [today] = useState(() => new Date())
  const dream = getDreamFunding(plan)
  const projection = project(plan, dream?.needed)

  function update(change: Partial<PlanState>) {
    setPlan(previous => ({ ...previous, ...change }))
  }

  return (
    <div className="plan-page">
      <header className="plan-header">
        <p className="eyebrow">The money plan</p>
        <h1>Plan the <em>money</em></h1>
        <p className="scenario-note">These are scenarios, not predictions or advice. Returns are before tax and fees.</p>
      </header>
      <div className="plan-layout">
        <section className="plan-panel plan-fields" aria-labelledby="plan-figures">
          <div>
            <h2 id="plan-figures">Your figures</h2>
            <p className="plan-muted">Change your figures to explore a different scenario.</p>
          </div>
          <FigureField label="Savings" value={plan.savings} onChange={savings => update({ savings })} />
          <FigureField label="Monthly contribution" value={plan.monthlyContribution}
            onChange={monthlyContribution => update({ monthlyContribution })} />
          <FigureField label="Expected annual return (%)" kind="return-pct" value={plan.annualReturnPct}
            onChange={annualReturnPct => update({ annualReturnPct })} />
          <FigureField label="Expected annual price rises (%)" kind="inflation-pct" value={plan.annualInflationPct}
            onChange={annualInflationPct => update({ annualInflationPct })} />
        </section>
        <section className="plan-panel plan-scenario" aria-labelledby="plan-scenario">
          <h2 id="plan-scenario">Your funding scenario</h2>
          {!dream ? (
            <div className="plan-empty">
              <h3>Start with the dream</h3>
              <p className="plan-muted">You could fill in the dream questions first. Your answers set the target for this scenario.</p>
              <Link className="button-primary" to="/dream">Tell us the dream <Arrow /></Link>
            </div>
          ) : projection ? (
            <>
              <FundingDate month={projection.month} today={today} />
              <BalanceChart points={projection.points} fundedMonth={projection.month} />
            </>
          ) : (
            <div className="plan-empty">
              <h3>See what your figures could mean</h3>
              <p className="plan-muted">Fill in your figures to see a date and compare your balance with the target.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
