import { useId } from 'react'
import { businesses, sampleLabel, sampleSource } from '../../data/sample'
import type { BusinessField, SampleBusiness } from '../../data/sample'
import type { PlanState } from '../../lib/plan-state'
import { FigureField } from '../FigureField'

const labels = {
  businessMonths: 'Months before it pays you',
  openingCost: 'Opening cost',
  ownerPayLow: 'Monthly owner pay, low end',
  ownerPayHigh: 'Monthly owner pay, high end',
}

export function BusinessFields({ plan, onChange, choosePreset = false, includeOpeningCost = true }: {
  plan: PlanState
  onChange: (change: Partial<PlanState>) => void
  choosePreset?: boolean
  includeOpeningCost?: boolean
}) {
  const id = useId()
  const fields = (Object.keys(labels) as BusinessField[]).filter(field => includeOpeningCost || field !== 'openingCost')
  const reversed = plan.ownerPayLow !== undefined && plan.ownerPayHigh !== undefined && plan.ownerPayLow > plan.ownerPayHigh

  return (
    <>
      {choosePreset && (
        <div className="scenario-select">
          <label htmlFor={id}>Start with a sample business</label>
          <select id={id} aria-describedby={`${id}-source`} value={plan.sampleBusiness ?? ''} onChange={event => {
            const preset = event.currentTarget.value as SampleBusiness | ''
            onChange(preset ? { ...businesses[preset], sampleBusiness: preset, editedBusiness: {} } : {
              sampleBusiness: undefined, editedBusiness: undefined, openingCost: undefined,
              businessMonths: undefined, ownerPayLow: undefined, ownerPayHigh: undefined,
            })
          }}>
            <option value="">Enter my own figures</option>
            {Object.keys(businesses).map(preset => <option key={preset}>{preset}</option>)}
          </select>
          <span id={`${id}-source`} className="figure-source">{sampleSource}</span>
        </div>
      )}
      {fields.map(field => (
        <FigureField key={`${plan.sampleBusiness}-${field}`} label={labels[field]} value={plan[field]}
          kind={field === 'businessMonths' ? 'business-months' : 'money'}
          required={field === 'businessMonths' || field === 'openingCost'}
          source={plan.sampleBusiness && !plan.editedBusiness?.[field] ? sampleLabel : undefined}
          onChange={value => onChange({ [field]: value, editedBusiness: { ...plan.editedBusiness, [field]: true } })} />
      ))}
      {reversed && <p className="figure-error">The high end needs to be at least as much as the low end.</p>}
    </>
  )
}
