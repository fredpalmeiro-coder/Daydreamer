import { Link } from '@tanstack/react-router'
import { Arrow } from '../components/icons'

export function Home() {
  return (
    <>
      <section className="hero-copy">
        <p className="eyebrow">A space to explore what’s next</p>
        <h1>Make room for a <em>different life.</em></h1>
        <p className="hero-description">
          A business of your own, a long break, or life after work. You could see what each path might look like, at your own pace.
        </p>
        <Link className="button-primary" to="/dream">Tell us the dream <Arrow /></Link>
      </section>
      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" className="eyebrow">Where to begin</h2>
        <div className="step-grid">
          <Link className="step-card" to="/dream">
            <span>
              <strong>Tell us the dream</strong>
              <span>Picture what you’d like your days to look like.</span>
            </span>
            <Arrow />
          </Link>
          <Link className="step-card" to="/my-money-plan">
            <span>
              <strong>Plan the money</strong>
              <span>Explore possibilities using your own figures.</span>
            </span>
            <Arrow />
          </Link>
        </div>
      </section>
    </>
  )
}
