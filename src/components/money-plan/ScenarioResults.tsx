import { assets, sampleLabel } from '../../data/sample'
import { normalizeMix } from '../../lib/arithmetic'
import { formatMoney } from '../../lib/format-money'
import { assetKeys } from '../../lib/money-scenarios'
import type { MoneyScenarios } from '../../lib/money-scenarios'
import { percent } from './MixFields'

const calendar = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })

export function calendarMonth(today: Date, month: number) {
  return calendar.format(new Date(today.getFullYear(), today.getMonth() + month, 1))
}

function tableDate(today: Date, month: number | null | undefined) {
  return month === undefined ? 'Add figures' : month === null ? 'Not within 50 years' :
    month === 0 ? 'Now' : `${calendarMonth(today, month)} · ${month} ${month === 1 ? 'month' : 'months'}`
}

export function ScenarioResults({ projection, today, business, sampleFall }: {
  projection: MoneyScenarios; today: Date; business: boolean; sampleFall: boolean
}) {
  return (
    <>
      {projection.caution && <p className="plan-muted">The typical date is less than five years away. Index funds can fall, so the date could move.</p>}
      <section className="plan-subsection" aria-labelledby="funding-comparison">
        <h3 id="funding-comparison">When you could go, by where the money sits</h3>
        <table className="plan-table" aria-labelledby="funding-comparison">
          <thead><tr>
            <th scope="col">Mix</th><th scope="col">Typical returns</th>
            <th scope="col">
              {projection.fallPct === undefined ? 'After a fall' : `After a ${projection.fallPct}% fall in index funds`}
              {sampleFall && <span className="figure-source block">{sampleLabel}</span>}
            </th>
          </tr></thead>
          <tbody>
            {projection.rows.map(row => {
              const mix = normalizeMix(row.weights)
              return (
                <tr key={row.name} className={row.selected ? 'plan-selected' : undefined}>
                  <th scope="row">
                    {row.name}{row.selected && ' (yours)'}
                    {row.name !== 'Single return' && row.name !== 'No investment' && (
                      <span className="plan-muted block">{assetKeys.map(asset => `${percent.format(mix[asset])} ${assets[asset].toLowerCase()}`).join(', ')}</span>
                    )}
                    {row.sample && <span className="figure-source block">{sampleLabel}</span>}
                  </th>
                  <td>{tableDate(today, row.normal)}</td><td>{row.hasMix ? tableDate(today, row.stressed) : 'Not applicable — no mix entered'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="plan-muted">The fall happens once, at each mix’s typical funding date, and affects only the index fund portion. The mix is assumed to stay the same.</p>
      </section>
      <section className="plan-subsection" aria-labelledby="after-going">
        <h3 id="after-going">After you go</h3>
        {!projection.after ? <p className="plan-muted">These figures don’t reach the target within 50 years, so there’s no start date for this part of the scenario.</p>
          : projection.after.length === 0 ? <p className="plan-muted">Add the low and high owner pay to compare what could happen after you go.</p>
          : <>
            <p className="plan-muted">Starting at the typical funding date. Income and spending rise with prices.
              {business && ' Owner pay increases gradually until the business reaches the monthly amount you entered.'}</p>
            <ul className="plan-after-list">
              {projection.after.map(row => (
                <li key={row.label}>
                  <strong>{row.label}</strong>
                  {(projection.sample || row.sample) && <span className="figure-source block">{sampleLabel}</span>}
                  <p>{row.result.runsOut === null ? 'Money lasts through month 600.' : `Money runs out in month ${row.result.runsOut}.`}</p>
                  <p>{row.result.incomeCovers === null ? 'Income doesn’t cover spending within 50 years.' : `Income first covers spending in month ${row.result.incomeCovers}.`}</p>
                  <p>Lowest balance: {formatMoney(row.result.lowestBalance)} in month {row.result.lowestMonth}.</p>
                </li>
              ))}
            </ul>
          </>}
      </section>
    </>
  )
}
