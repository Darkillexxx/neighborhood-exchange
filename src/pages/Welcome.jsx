import Button from '../components/Button.jsx'
import DuskHero from '../components/DuskHero.jsx'
import './Welcome.css'

/** The brand moment before the app. App.jsx shows it once, on the first visit. */
export default function Welcome({ onStart }) {
  return (
    <main className="welcome">
      <DuskHero variant="screen" className="welcome__hero">
        <div className="welcome__bar">
          <span>kiez</span>
          <span>Starter Pack</span>
        </div>
        <h1 className="dusk-hero__headline welcome__headline">
          <span>Everything</span>
          <span style={{ '--indent': '2.9em' }}>your new</span>
          <span style={{ '--indent': '0.8em' }}>home needs.</span>
        </h1>
      </DuskHero>

      <div className="welcome__body">
        <p className="welcome__lead">In one go.</p>
        <p className="welcome__text">Second-hand, from neighbours who are moving out.</p>
        <Button onClick={onStart}>Get started</Button>
      </div>
    </main>
  )
}
