import type { FormEvent, Ref } from 'react'
import { Arrow } from '../icons'
import { companions, concerns, paths, timings } from '../../lib/dream-options'
import type { PlanState } from '../../lib/plan-state'
import { FigureField } from '../FigureField'

const questions = {
  path: 'What would you do with your days?',
  business: 'What would it take to open your business?',
  location: 'Where?',
  companion: 'Who is coming with you?',
  timing: 'When would you like to go?',
  concern: 'What is holding you back most?',
  money: 'Two numbers',
}

export type Question = keyof typeof questions

const baseQuestions: Question[] = ['path', 'location', 'companion', 'timing', 'concern', 'money']
const businessQuestions: Question[] = ['path', 'business', 'location', 'companion', 'timing', 'concern', 'money']

export function questionSequence(plan: PlanState) {
  return plan.path === 'business' ? businessQuestions : baseQuestions
}

export function questionError(question: Question, plan: PlanState): string | undefined {
  if (question === 'path' && !plan.path) return 'Choose the path you’d like to picture.'
  if (question === 'business') {
    if (plan.businessMonths === undefined) return 'Enter how many whole months it could take before your business pays you.'
    if (plan.openingCost === undefined) return 'Enter what you think it could cost to open the business.'
  }
  if (question === 'location' && plan.location !== 'stay') {
    if (!plan.placeName?.trim()) return 'Enter the name of the place you have in mind.'
    if (plan.placeMonthlyCost === undefined) return 'Enter what you think it could cost per month.'
  }
  if (question === 'companion' && !plan.companion) return 'Choose who’s coming with you.'
  if (question === 'timing' && !plan.timing) return 'Choose a timing, or pick “no date yet.”'
  if (question === 'concern' && !plan.concern) return 'Choose what’s holding you back most.'
  if (question === 'money' && (plan.savings === undefined || plan.monthlySpending === undefined)) {
    return 'Enter your savings and current monthly spending to see the scenario.'
  }
}

function Choice({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" className="dream-choice" aria-pressed={selected} onClick={onClick}>
      {label}
      <Arrow />
    </button>
  )
}

function Choices<T extends string>({
  options,
  selected,
  onChoose,
}: {
  options: Record<T, string>
  selected: T | undefined
  onChoose: (option: T) => void
}) {
  return (
    <div className="dream-choices">
      {(Object.keys(options) as T[]).map(option => (
        <Choice key={option} label={options[option]} selected={selected === option} onClick={() => onChoose(option)} />
      ))}
    </div>
  )
}

const concernLabels = {
  money: concerns.money.label,
  fear: concerns.fear.label,
  age: concerns.age.label,
  unsure: concerns.unsure.label,
}

export function DreamQuestion({
  question,
  plan,
  headingRef,
  onChange,
  onAdvance,
  onBack,
  onSubmit,
  error,
}: {
  question: Question
  plan: PlanState
  headingRef: Ref<HTMLHeadingElement>
  onChange: (change: Partial<PlanState>) => void
  onAdvance: (change: Partial<PlanState>) => void
  onBack: () => void
  onSubmit: (event: FormEvent) => void
  error: string | undefined
}) {
  const hasFigures = question === 'business' || question === 'money' || (question === 'location' && plan.location === 'elsewhere')

  return (
    <form className="dream-question" onSubmit={onSubmit} noValidate>
      <h2 ref={headingRef} tabIndex={-1}>{questions[question]}</h2>

      {question === 'path' && <Choices options={paths} selected={plan.path} onChoose={path => onAdvance({ path })} />}
      {question === 'business' && (
        <div className="dream-fields">
          <FigureField label="Months before it pays you" value={plan.businessMonths} kind="business-months"
            onChange={businessMonths => onChange({ businessMonths })} />
          <FigureField label="Opening cost" value={plan.openingCost} onChange={openingCost => onChange({ openingCost })} />
        </div>
      )}
      {question === 'location' && (
        <>
          <div className="dream-choices">
            <Choice label="Stay where I am" selected={plan.location === 'stay'} onClick={() => onAdvance({ location: 'stay' })} />
            <Choice label="Somewhere else" selected={plan.location === 'elsewhere'} onClick={() => onChange({ location: 'elsewhere' })} />
          </div>
          {plan.location === 'elsewhere' && (
            <div className="dream-fields">
              <div className="figure-field">
                <label htmlFor="dream-place">Place name</label>
                <div className="figure-input">
                  <input id="dream-place" value={plan.placeName ?? ''} required
                    onChange={event => onChange({ placeName: event.currentTarget.value })} />
                </div>
              </div>
              <FigureField label="What could it cost per month?" value={plan.placeMonthlyCost}
                onChange={placeMonthlyCost => onChange({ placeMonthlyCost })} />
            </div>
          )}
        </>
      )}
      {question === 'companion' && <Choices options={companions} selected={plan.companion} onChoose={companion => onAdvance({ companion })} />}
      {question === 'timing' && <Choices options={timings} selected={plan.timing} onChoose={timing => onAdvance({ timing })} />}
      {question === 'concern' && <Choices options={concernLabels} selected={plan.concern} onChoose={concern => onAdvance({ concern })} />}
      {question === 'money' && (
        <div className="dream-fields">
          <FigureField label="Savings available to spend" value={plan.savings} onChange={savings => onChange({ savings })} />
          <FigureField label="Current monthly spending" value={plan.monthlySpending} onChange={monthlySpending => onChange({ monthlySpending })} />
        </div>
      )}

      {error && <p className="dream-error" role="alert">{error}</p>}
      {question !== 'path' && (
        <div className="dream-actions">
          <button type="button" className="dream-back" onClick={onBack}>Back</button>
          {hasFigures && (
            <button type="submit" className="button-primary">
              {question === 'money' ? 'See your scenario' : 'Continue'} <Arrow />
            </button>
          )}
        </div>
      )}
    </form>
  )
}
