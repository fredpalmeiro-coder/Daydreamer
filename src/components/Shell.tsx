import { Link, Outlet, useMatch } from '@tanstack/react-router'
import { HorizonMark } from './icons'
import { Sky } from './Sky'
import { ThemeToggle } from './ThemeToggle'

export function Shell() {
  const dream = useMatch({ from: '/dream', shouldThrow: false })
  const moneyPlan = useMatch({ from: '/my-money-plan', shouldThrow: false })
  const journey = useMatch({ from: '/your-journey', shouldThrow: false })

  return (
    <div className="site">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="frame header-row">
          <Link to="/" className="wordmark">
            <span className="brand-mark"><HorizonMark /></span>
            <span>Daydreamer</span>
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link to="/" activeOptions={{ exact: true }}>Home</Link>
            <Link to="/dream">Tell us the dream</Link>
            <Link to="/my-money-plan">Plan the money</Link>
            <Link to="/your-journey">Your journey</Link>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main className={dream ? 'frame dream-frame' : moneyPlan || journey ? 'frame plan-frame' : 'frame main-frame'} id="main-content" tabIndex={-1}>
        {!dream && !moneyPlan && !journey && <Sky />}
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="frame footer-row">
          <Link to="/" className="wordmark">
            <span className="brand-mark"><HorizonMark /></span>
            <span>Daydreamer</span>
          </Link>
          <p>Scenarios, not predictions or advice.</p>
        </div>
      </footer>
    </div>
  )
}
