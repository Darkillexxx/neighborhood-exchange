import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import Button from '../components/Button.jsx'
import ListRow from '../components/ListRow.jsx'
import useSaved from '../useSaved.js'
import useSettings from '../useSettings.js'
import { getAllItems, loadPostedItems } from '../data/postedItems.js'
import { getHandovers, pickupStats } from '../data/handovers.js'
import { getNotifications, loadReadIds } from '../data/notifications.js'
import { shortDay } from '../data/calendar.js'
import './You.css'

export default function You() {
  const [settings] = useSettings()
  const { saved } = useSaved()
  const mine = loadPostedItems()
  const handovers = getHandovers(mine)
  const stats = pickupStats(handovers)
  const savedCount = getAllItems().filter((item) => !item.mine && saved.includes(item.id)).length
  const handedItems = handovers.reduce((sum, h) => sum + h.items.length, 0)
  const readIds = loadReadIds()
  const unread = getNotifications().filter((n) => !readIds.includes(n.id)).length

  const menu = [
    { to: '/you/saved', title: 'Saved items', count: savedCount },
    { to: '/you/listings', title: 'My listings', count: mine.length },
    { to: '/you/handovers', title: 'Handover history', count: handedItems },
    { to: '/you/notifications', title: 'Notifications', count: unread || null, label: `${unread} unread` },
  ]

  return (
    <main className="screen you">
      <header className="you__header">
        <span className="you__brand">kiez</span>
        <Link to="/settings" className="you__settings">
          Settings
        </Link>
      </header>

      <section className="you__hello" aria-label="You">
        <Avatar name={settings.firstName} tint="lilac" size={64} />
        <h1 className="you__greeting">Hello, {settings.firstName}.</h1>
        <p className="you__meta">
          Moved in {shortDay(settings.movedIn)} · {settings.neighbourhood}
        </p>
      </section>

      <ul className="you__stats">
        <li className="you__stat">
          <span className="you__stat-figure">{stats.items}</span>
          <span className="you__stat-label">Picked up</span>
        </li>
        <li className="you__stat">
          <span className="you__stat-figure">€{stats.spent}</span>
          <span className="you__stat-label">Spent</span>
        </li>
        <li className="you__stat">
          <span className="you__stat-figure">€{stats.savedVsNew}</span>
          <span className="you__stat-label">Saved vs new</span>
        </li>
      </ul>

      <section className="you__promo">
        <h2 className="you__promo-title">Moving out?</h2>
        <p className="you__promo-text">List your whole flat in ten minutes.</p>
        <Button variant="on-colour" size="small" to="/post">
          Start a moving-out sale
        </Button>
      </section>

      <ul className="you__menu">
        {menu.map((row) => (
          <ListRow
            key={row.to}
            to={row.to}
            title={row.title}
            trailing={
              <span className="you__menu-end">
                {row.count !== null && (
                  <span className="you__count" aria-label={row.label}>
                    {row.count}
                  </span>
                )}
                <span aria-hidden="true">→</span>
              </span>
            }
          />
        ))}
      </ul>
    </main>
  )
}
