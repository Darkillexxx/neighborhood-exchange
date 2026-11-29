import { NavLink } from 'react-router-dom'
import { CirclePlus, House, Map, MessageCircle, User } from 'lucide-react'
import './BottomNav.css'

// "Sell" still opens /post: the Sell flow gets its own route in #15.
// Icons were added on top of the text-only design on purpose (see #6).
const TABS = [
  { to: '/', label: 'Home', Icon: House, end: true },
  { to: '/nearby', label: 'Nearby', Icon: Map },
  { to: '/post', label: 'Sell', Icon: CirclePlus },
  { to: '/chats', label: 'Chats', Icon: MessageCircle },
  { to: '/you', label: 'You', Icon: User },
]

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => (isActive ? 'bottom-nav__tab bottom-nav__tab--active' : 'bottom-nav__tab')}
        >
          {({ isActive }) => (
            <>
              <Icon className="bottom-nav__icon" size={22} strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
              <span className="bottom-nav__label">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
