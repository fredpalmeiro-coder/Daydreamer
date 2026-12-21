import { useId, useState } from 'react'
import './figure-field.css'

type FigureKind = 'money' | 'business-months' | 'months' | 'return-pct' | 'inflation-pct'
type FigureRule = {
  min: number
  max?: number
  exclusiveMin?: boolean
  step: string
  error: string
}

const rules: Record<FigureKind, FigureRule> = {
  money: { min: 0, step: '0.01', error: 'Enter a non-negative amount in dollars and cents.' },
  'business-months': { min: 1, max: 120, step: '1', error: 'Enter a whole number from 1 to 120.' },
  months: { min: 0, step: '1', error: 'Enter a whole number of months, or leave this blank.' },
  'return-pct': { min: -100, max: 100, exclusiveMin: true, step: 'any', error: 'Enter a percentage greater than −100% and no more than 100%.' },
  'inflation-pct': { min: 0, max: 100, step: 'any', error: 'Enter a percentage from 0% to 100%.' },
}

export function FigureField({
  label,
  value,
  onChange,
  kind = 'money',
  required = true,
  source = 'Your figures',
}: {
  label: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  kind?: FigureKind
  required?: boolean
  source?: string
}) {
  const id = useId()
  const [invalid, setInvalid] = useState(false)
  const money = kind === 'money'
  const percent = kind === 'return-pct' || kind === 'inflation-pct'
  const { min, max, step, error, exclusiveMin } = rules[kind]

  return (
    <div className="figure-field">
      <label htmlFor={id}>{label}</label>
      <div className="figure-input">
        {money && <span aria-hidden="true">$</span>}
        <input
          id={id}
          type="number"
          inputMode={money || kind === 'inflation-pct' ? 'decimal' : kind === 'return-pct' ? undefined : 'numeric'}
          defaultValue={value}
          min={min}
          max={max}
          step={step}
          required={required}
          aria-describedby={invalid ? `${id}-source ${id}-error` : `${id}-source`}
          aria-invalid={invalid || undefined}
          onChange={({ currentTarget }) => {
            const amount = currentTarget.valueAsNumber
            const valid = currentTarget.validity.valid && Number.isFinite(amount) && (!exclusiveMin || amount > min)
            setInvalid(!valid && (currentTarget.value !== '' || currentTarget.validity.badInput))
            onChange(valid ? amount : undefined)
          }}
        />
        {percent && <span aria-hidden="true">%</span>}
      </div>
      <p id={`${id}-source`} className="figure-source">{source}</p>
      {invalid && <p id={`${id}-error`} className="figure-error">{error}</p>}
    </div>
  )
}
