import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { FigureField } from '../components/FigureField'
import { Arrow, HorizonMark } from '../components/icons'
import { BalanceChart } from '../components/money-plan/BalanceChart'
import { BusinessFields } from '../components/dream/BusinessFields'
import { MixFields } from '../components/money-plan/MixFields'
import { calendarMonth, ScenarioResults } from '../components/money-plan/ScenarioResults'
import { sampleLabel } from '../data/sample'
import { fundingUsesSample, getDreamFunding } from '../lib/dream-funding'
import { formatMoney } from '../lib/format-money'
import { getMoneyScenarios } from '../lib/money-scenarios'
import type { PlanState } from '../lib/plan-state'
import { usePlan } from '../lib/plan-store'
import '../components/money-plan/money-plan.css'

function FundingDate({ month, today, sample }: { month: number | null; today: Date; sample: boolean }) {
  return (
    <div className="plan-date">
      <span className="plan-date-icon"><HorizonMark /></span>
      <div>
        <p className="eyebrow">Funding date</p>
        <p className="plan-date-value">
          {month === null ? 'Not reached within 50 years with these figures.' :
            month === 0 ? 'You could meet the target now.' : `You could meet the target in ${month} ${month === 1 ? 'month' : 'months'}.`}
        </p>
        {month !== null && <p className="plan-muted">{calendarMonth(today, month)}</p>}
        <p className="figure-source">{sample ? sampleLabel : 'Your figures'}</p>
      </div>
    </div>
  )
}

export function MyMoneyPlan() {
  const { plan, setPlan } = usePlan()
  const [today] = useState(() => new Date())
  const dream = getDreamFunding(plan)
  const projection = dream && getMoneyScenarios(plan, dream)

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
            {dream && <p className="plan-target-summary">Your target in today’s money is <strong>{formatMoney(dream.needed)}</strong> for {dream.months} months and any opening costs.
              {fundingUsesSample(plan) && <span className="figure-source block">{sampleLabel}</span>}
            </p>}
          </div>
          <FigureField label="Savings" value={plan.savings} onChange={savings => update({ savings })} />
          <FigureField label="Monthly contribution" value={plan.monthlyContribution}
            onChange={monthlyContribution => update({ monthlyContribution })} />
          <FigureField label="Expected annual price rises (%)" kind="inflation-pct" value={plan.annualInflationPct}
            onChange={annualInflationPct => update({ annualInflationPct })} />
          <section className="plan-subsection" aria-labelledby="income-after-going">
            <h3 id="income-after-going">What comes in after you go</h3>
            <FigureField label="Other monthly income after you go" value={plan.otherIncome} required={false}
              onChange={otherIncome => update({ otherIncome })} />
            <p className="plan-muted">Other income lowers the target. Leave it blank if you aren’t counting any. The target does not count future owner pay.</p>
            {plan.path === 'business' && <BusinessFields plan={plan} onChange={update} includeOpeningCost={false} />}
          </section>
          {dream && <MixFields plan={plan} onChange={update} />}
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
              <FundingDate month={projection.month} today={today} sample={projection.sample} />
              <BalanceChart points={projection.points} fundedMonth={projection.month} afterFall={projection.afterFall}
                allSavings={projection.allSavings} sample={projection.sample}
                sampleFall={plan.marketFallPct === undefined || projection.sample}
                sampleSavings={plan.returnEdits?.savings === undefined || fundingUsesSample(plan)} />
              <ScenarioResults projection={projection} today={today} business={plan.path === 'business'} sampleFall={plan.marketFallPct === undefined} />
              <Link className="button-primary plan-journey-link" to="/your-journey">Start this journey <Arrow /></Link>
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
