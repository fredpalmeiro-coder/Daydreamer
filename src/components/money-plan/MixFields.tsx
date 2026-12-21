import { assets, sampleLabel, sampleSource } from '../../data/sample'
import { normalizeMix } from '../../lib/arithmetic'
import { assetKeys, getAssetReturn, getFall, getMix, presetKeys } from '../../lib/money-scenarios'
import type { PlanState } from '../../lib/plan-state'
import { FigureField } from '../FigureField'

export const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 })

export function MixFields({ plan, onChange }: { plan: PlanState; onChange: (change: Partial<PlanState>) => void }) {
  const weights = getMix(plan)
  const normalized = weights && normalizeMix(weights)
  return (
    <section className="plan-subsection" aria-labelledby="where-money-sits">
      <h3 id="where-money-sits">Where it sits</h3>
      <div className="scenario-pills" role="group" aria-label="Investment mix">
        {presetKeys.map(mix => (
          <button key={mix} type="button" aria-pressed={plan.mix === mix} onClick={() => onChange({ mix })}>{mix}</button>
        ))}
        <button type="button" aria-pressed={plan.mix === 'custom'} onClick={() => onChange({ mix: 'custom' })}>Custom mix</button>
        <button type="button" aria-pressed={plan.mix === undefined} onClick={() => onChange({ mix: undefined })}>Single return</button>
      </div>
      {plan.mix === undefined ? (
        <FigureField label="Expected annual return (%)" kind="return-pct" value={plan.annualReturnPct}
          onChange={annualReturnPct => onChange({ annualReturnPct })} />
      ) : plan.mix === 'No investment' ? (
        <p className="plan-muted">Cash earns no return in this scenario.</p>
      ) : (
        <>
          {plan.mix === 'custom' && (
            <>
              {assetKeys.map(asset => (
                <FigureField key={asset} label={`${assets[asset]} mix (%)`} kind="inflation-pct" value={plan.customMix?.[asset]}
                  onChange={value => onChange({ customMix: { ...plan.customMix, [asset]: value } })} />
              ))}
              <p className="plan-muted">Enter all three weights, using zero where needed. Nonzero weights are scaled to add up to 100%.</p>
            </>
          )}
          {normalized && (
            <p className="plan-muted">{assetKeys.map(asset => `${percent.format(normalized[asset])} ${assets[asset].toLowerCase()}`).join(' · ')}
              <span className="figure-source block">{plan.mix === 'custom' ? 'Your figures' : sampleLabel}</span>
            </p>
          )}
        </>
      )}
      <details open={plan.mix !== undefined && plan.mix !== 'No investment' ? true : undefined}>
        <summary>What each might earn in a year</summary>
        <p className="figure-source">{sampleSource}</p>
        {assetKeys.map(asset => (
          <FigureField key={asset} label={`${assets[asset]} annual return (%)`} kind="return-pct" value={getAssetReturn(plan, asset)}
            source={plan.returnEdits?.[asset] === undefined ? sampleLabel : undefined}
            onChange={value => onChange({ returnEdits: { ...plan.returnEdits, [asset]: value ?? null } })} />
        ))}
        <FigureField label="Index fund market fall (%)" kind="inflation-pct" value={getFall(plan)}
          source={plan.marketFallPct === undefined ? sampleLabel : undefined}
          onChange={value => onChange({ marketFallPct: value ?? null })} />
      </details>
    </section>
  )
}
