import { useId, useState } from 'react'

export function FigureField({
  label,
  value,
  onChange,
  kind = 'money',
  required = true,
}: {
  label: string
  value: number | undefined
  onChange: (value: number | undefined) => void
  kind?: 'money' | 'business-months' | 'months'
  required?: boolean
}) {
  const id = useId()
  const [invalid, setInvalid] = useState(false)
  const money = kind === 'money'
  const businessMonths = kind === 'business-months'
  const error = businessMonths
    ? 'Enter a whole number from 1 to 120.'
    : money ? 'Enter a non-negative amount in dollars and cents.' : 'Enter a whole number of months, or leave this blank.'

  return (
    <div className="dream-field">
      <label htmlFor={id}>{label}</label>
      <div className="dream-input">
        {money && <span aria-hidden="true">$</span>}
        <input
          id={id}
          type="number"
          inputMode={money ? 'decimal' : 'numeric'}
          defaultValue={value}
          min={businessMonths ? 1 : 0}
          max={businessMonths ? 120 : undefined}
          step={money ? '0.01' : '1'}
          required={required}
          aria-describedby={invalid ? `${id}-source ${id}-error` : `${id}-source`}
          aria-invalid={invalid || undefined}
          onChange={({ currentTarget }) => {
            const valid = currentTarget.validity.valid && Number.isFinite(currentTarget.valueAsNumber)
            setInvalid(!valid && (currentTarget.value !== '' || currentTarget.validity.badInput))
            onChange(valid ? currentTarget.valueAsNumber : undefined)
          }}
        />
      </div>
      <p id={`${id}-source`} className="dream-source">Your figures</p>
      {invalid && <p id={`${id}-error`} className="dream-error">{error}</p>}
    </div>
  )
}
