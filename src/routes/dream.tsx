import { Link } from '@tanstack/react-router'
import { Arrow } from '../components/icons'

export function Dream() {
  return (
    <section className="hero-copy">
      <p className="eyebrow">The dream</p>
      <h1>Tell us the <em>dream.</em></h1>
      <p className="hero-description">
        What could your days look like if work looked different? This is where the dream interview will live.
      </p>
      <Link className="button-primary" to="/my-money-plan">See the money plan <Arrow /></Link>
    </section>
  )
}
