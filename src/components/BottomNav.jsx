import { NavLink } from 'react-router-dom'
import './BottomNav.css'

// "Sell" still opens /post: the Sell flow gets its own route in #15.
const TABS = [
  { to: '/', label: 'Home', end: true },
  { to: '/nearby', label: 'Nearby' },
  { to: '/post', label: 'Sell' },
  { to: '/chats', label: 'Chats' },
  { to: '/you', label: 'You' },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => (isActive ? 'bottom-nav__tab bottom-nav__tab--active' : 'bottom-nav__tab')}
        >
          <span className="bottom-nav__dot" aria-hidden="true" />
          <span className="bottom-nav__label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
