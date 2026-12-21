import { Link } from '@tanstack/react-router'
import { Arrow } from '../components/icons'

export function MyMoneyPlan() {
  return (
    <section className="hero-copy">
      <p className="eyebrow">The money plan</p>
      <h1>Plan the <em>money</em></h1>
      <p className="scenario-note">These are scenarios, not predictions or advice. Returns are before tax and fees.</p>
      <p className="hero-description">
        This is where you could use your own figures to explore what a different life might cost. The money planner isn’t part of this preview yet.
      </p>
      <Link className="button-primary" to="/dream">Back to the dream <Arrow /></Link>
    </section>
  )
}
