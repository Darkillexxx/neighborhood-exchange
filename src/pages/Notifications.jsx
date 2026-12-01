import { useState } from 'react'
import { Link } from 'react-router-dom'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import {
  getNotifications,
  groupNotifications,
  loadReadIds,
  notificationTarget,
  relativeTime,
  saveReadIds,
  withRead,
} from '../data/notifications.js'
import useStarterPlan from '../useStarterPlan.js'
import './Notifications.css'

export default function Notifications() {
  const [plan] = useStarterPlan()
  const [now] = useState(() => new Date())
  const [notifications] = useState(() => getNotifications(now))
  const [readIds, setReadIds] = useState(loadReadIds)

  const isUnread = (n) => !readIds.includes(n.id)
  const allRead = notifications.every((n) => !isUnread(n))

  const markRead = (ids) => {
    setReadIds(ids)
    saveReadIds(ids)
  }

  return (
    <main className="screen sub-screen notifications">
      <ScreenHeader
        to="/you"
        right={
          allRead ? (
            <span>All read ✓</span>
          ) : (
            <button type="button" onClick={() => markRead(notifications.map((n) => n.id))}>
              Mark all read
            </button>
          )
        }
      />
      <ScreenTitle>Updates.</ScreenTitle>

      {groupNotifications(notifications, now).map((group) => (
        <section key={group.id} className="notifications__group" aria-labelledby={`group-${group.id}`}>
          <SectionLabel>
            <span id={`group-${group.id}`}>{group.label}</span>
          </SectionLabel>
          <ul className="notifications__list">
            {group.items.map((n) => (
              <li key={n.id} className="notification">
                <Link to={notificationTarget(n, Boolean(plan.pack))} className="notification__body" onClick={() => markRead(withRead(readIds, n.id))}>
                  <span className="notification__type" style={{ '--type-tint': `var(--${n.tint})` }} aria-hidden="true" />
                  <span className="notification__text">
                    <span className="notification__title">{n.title}</span>
                    <span className="notification__sub">{n.sub}</span>
                  </span>
                  <span className="notification__end">
                    <time dateTime={n.at.toISOString()} className="notification__time">
                      {relativeTime(n.at, now)}
                    </time>
                    {isUnread(n) && (
                      <span className="notification__unread">
                        <span className="visually-hidden">Unread</span>
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
