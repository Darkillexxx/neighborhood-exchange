import { Link } from 'react-router-dom'
import './ScreenHeader.css'

const ARROWS = { back: '←', close: '×' }

/**
 * Top line of a sub-screen: a mono text link on the left ("← Back", "× Close",
 * "← Rooms") and mono meta or an action on the right ("1 / 3", "12 saved", "Save").
 * The left link goes to `to`, or calls `onBack` when there is no fixed target.
 */
export default function ScreenHeader({ label = 'Back', icon = 'back', to, onBack, right }) {
  const text = (
    <>
      <span aria-hidden="true">{ARROWS[icon]}</span> {label}
    </>
  )

  return (
    <header className="screen-header">
      {to ? (
        <Link to={to} className="screen-header__back">
          {text}
        </Link>
      ) : (
        <button type="button" className="screen-header__back" onClick={onBack}>
          {text}
        </button>
      )}
      {right && <div className="screen-header__right">{right}</div>}
    </header>
  )
}
