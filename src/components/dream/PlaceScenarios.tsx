import { useId } from 'react'
import { costLevels, places, sampleLabel, sampleSource } from '../../data/sample'
import type { SamplePlace } from '../../data/sample'
import { getHousehold, getPlaceCosts } from '../../lib/dream-funding'
import type { PlanState } from '../../lib/plan-state'
import { FigureField } from '../FigureField'

type Props = { plan: PlanState; onChange: (change: Partial<PlanState>) => void }

export function PlacePicker({ plan, onChange }: Props) {
  const id = useId()
  return (
    <div className="scenario-select">
      <label htmlFor={id}>Explore a sample place</label>
      <select id={id} aria-describedby={`${id}-source`} value={plan.samplePlace ?? ''} onChange={event => {
        const place = event.currentTarget.value as SamplePlace | ''
        onChange({
          samplePlace: place || undefined, placeName: place || undefined, costEdits: undefined,
          costLevel: undefined, placeMonthlyCost: undefined,
        })
      }}>
        <option value="">Type a place</option>
        {Object.keys(places).map(place => <option key={place}>{place}</option>)}
      </select>
      <span id={`${id}-source`} className="figure-source">{sampleSource}</span>
    </div>
  )
}

export function PlaceScenarios({ plan, onChange }: Props) {
  const costs = getPlaceCosts(plan)
  if (!costs) return (
    <FigureField label="What could it cost per month?" value={plan.placeMonthlyCost}
      onChange={placeMonthlyCost => onChange({ placeMonthlyCost })} />
  )
  const level = plan.costLevel ?? 'Typical'
  const { adults, children } = getHousehold(plan)

  return (
    <div className="scenario-options">
      <div className="scenario-pills" role="group" aria-label="Cost of living level">
        {costLevels.map(costLevel => (
          <button key={costLevel} type="button" aria-pressed={level === costLevel} onClick={() => onChange({ costLevel })}>{costLevel}</button>
        ))}
      </div>
      <details>
        <summary>See what this includes</summary>
        <p className="dream-muted">Monthly costs in US dollars for one adult, before the household adjustment.</p>
        {costs.some(cost => cost.sample) && <p className="figure-source">{sampleSource}</p>}
        <div className="dream-fields">
          {costs.map(({ label, value, sample }) => (
            <FigureField key={`${plan.samplePlace}-${level}-${label}`} label={label} value={value ?? undefined}
              source={sample ? sampleLabel : undefined}
              onChange={amount => onChange({ costEdits: {
                ...plan.costEdits, [level]: { ...plan.costEdits?.[level], [label]: amount ?? null },
              } })} />
          ))}
          {plan.companion === 'family' && (
            <>
              <FigureField label="Adults in your household" kind="business-months" value={adults ?? undefined}
                source={plan.householdAdults === undefined ? sampleLabel : undefined}
                onChange={value => onChange({ householdAdults: value ?? null })} />
              <FigureField label="Children in your household" kind="months" value={children ?? undefined}
                source={plan.householdChildren === undefined ? sampleLabel : undefined}
                onChange={value => onChange({ householdChildren: value ?? null })} />
            </>
          )}
        </div>
      </details>
    </div>
  )
}
