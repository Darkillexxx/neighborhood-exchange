import { NavLink, useLocation } from 'react-router-dom'
import './BottomNav.css'

// Text-only tabs with a dot above the active one, as in the design
const TABS = [
  { to: '/', label: 'Home' },
  { to: '/nearby', label: 'Nearby' },
  { to: '/post', label: 'Sell' },
  { to: '/chats', label: 'Chats' },
  { to: '/you', label: 'You' },
]

export default function BottomNav() {
  const { pathname } = useLocation()
  // The category pages belong to Home: its tab stays active on them
  const inHome = pathname === '/' || pathname === '/categories' || pathname.startsWith('/category/')

  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => ((to === '/' ? inHome : isActive) ? 'bottom-nav__tab bottom-nav__tab--active' : 'bottom-nav__tab')}
        >
          <span className="bottom-nav__dot" aria-hidden="true" />
          <span className="bottom-nav__label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
