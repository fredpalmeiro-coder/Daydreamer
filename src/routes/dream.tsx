import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { DreamPostcard } from '../components/dream/DreamPostcard'
import { DreamQuestion, questionError, questionSequence } from '../components/dream/DreamQuestion'
import type { Question } from '../components/dream/DreamQuestion'
import { DreamReveal } from '../components/dream/DreamReveal'
import type { PlanState } from '../lib/plan-state'
import { usePlan } from '../lib/plan-store'
import '../components/dream/dream.css'

type Screen = Question | 'reveal'

const encouragement = {
  path: 'That’s a place to start.',
  business: 'The idea is taking shape.',
  location: 'It’s getting easier to picture.',
  companion: 'The details make it yours.',
  timing: 'There’s room to explore.',
  concern: 'That’s worth making space for.',
  money: 'Let’s see what your figures can tell you.',
} satisfies Record<Question, string>

export function Dream() {
  const { plan, setPlan } = usePlan()
  const sequence = questionSequence(plan)
  const [screen, setScreen] = useState<Screen>(() => sequence.find(question => questionError(question, plan)) ?? 'reveal')
  const [pending, setPending] = useState<Screen | null>(null)
  const [error, setError] = useState<string>()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const questionIndex = screen === 'reveal' ? sequence.length - 1 : sequence.indexOf(screen)

  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => {
      setScreen(pending)
      setPending(null)
    }, 850)
    return () => window.clearTimeout(timer)
  }, [pending])

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [screen])

  function update(change: Partial<PlanState>) {
    setError(undefined)
    setPlan(previous => ({ ...previous, ...change }))
  }

  function advance(change: Partial<PlanState>) {
    if (screen === 'reveal' || pending) return
    const updated = { ...plan, ...change }
    const nextSequence = questionSequence(updated)
    const next = nextSequence[nextSequence.indexOf(screen) + 1] ?? 'reveal'
    update(change)

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setScreen(next)
    else setPending(next)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (screen === 'reveal') return

    const message = questionError(screen, plan)
    if (message) setError(message)
    else advance({})
  }

  function back() {
    setError(undefined)
    setScreen(screen === 'reveal' ? 'money' : sequence[questionIndex - 1] ?? 'path')
  }

  return (
    <div className="dream-page">
      <header className="dream-header">
        <p className="eyebrow">The dream</p>
        <h1>Tell us the <em>dream.</em></h1>
      </header>
      <div className="dream-layout">
        <DreamPostcard plan={plan} />
        <section className="dream-panel" aria-label={screen === 'reveal' ? 'Dream scenario' : 'Dream interview'}>
          {screen === 'reveal' ? (
            <DreamReveal plan={plan} headingRef={headingRef} onChange={update} onBack={back} />
          ) : (
            <>
              <div className="dream-progress">
                <p className="eyebrow">Question {questionIndex + 1} of {sequence.length}</p>
                <progress aria-label="Interview progress" value={questionIndex + 1} max={sequence.length} />
              </div>
              {pending ? (
                <p className="dream-pause" role="status">{encouragement[screen]}</p>
              ) : (
                <DreamQuestion
                  key={screen}
                  question={screen}
                  plan={plan}
                  headingRef={headingRef}
                  onChange={update}
                  onAdvance={advance}
                  onBack={back}
                  onSubmit={submit}
                  error={error}
                />
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
