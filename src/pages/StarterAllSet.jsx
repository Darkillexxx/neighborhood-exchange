import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import DuskHero from '../components/DuskHero.jsx'
import PageFooter from '../components/PageFooter.jsx'
import useStarterPlan from '../useStarterPlan.js'
import { weekdayName } from '../data/calendar.js'
import { loadChats } from '../data/chats.js'
import { getAllItems } from '../data/postedItems.js'
import { allSetSummary, countItems, packGroups, packLines, packStops } from '../data/starterPack.js'
import { vanLinkLabel } from '../data/van.js'
import './Starter.css'

/** "All set for Saturday.": the pickups of the reserved pack, in the order of the day. */
export default function StarterAllSet() {
  const [plan] = useStarterPlan()
  const [chats] = useState(loadChats)

  if (!plan.pack || !plan.reserved) return <Navigate to="/starter-pack/pack" replace />

  const groups = packGroups(packLines(plan.pack, getAllItems()))
  const stops = packStops(groups, chats)
  const count = groups.reduce((sum, group) => sum + group.items.length, 0)

  if (stops.length === 0) return <Navigate to="/starter-pack/pack" replace />

  return (
    <main className="all-set">
      <DuskHero variant="header" className="all-set__hero">
        <div className="all-set__bar">
          <span>kiez</span>
          <Link to="/">Done</Link>
        </div>
        <h1 className="dusk-hero__headline all-set__headline">
          <span>All set</span>
          <span style={{ '--indent': '4.8em' }}>for</span>
          <span style={{ '--indent': '2.1em' }}>{weekdayName(stops[0].day)}.</span>
        </h1>
      </DuskHero>

      <div className="all-set__body">
        <p className="all-set__summary">{allSetSummary(stops)}</p>

        <ol className="stops">
          {stops.map((stop) => (
            <li key={stop.sellerId} className="stop">
              <Link to={`/chats/${stop.chatId}`} className="stop__body">
                <span className="stop__time">{stop.time}</span>
                <span className="stop__dot" style={{ '--stop-tint': `var(--${stop.seller.tint})` }} aria-hidden="true" />
                <span className="stop__text">
                  <span className="stop__name">{stop.seller.name}</span>
                  <span className="stop__meta">
                    {stop.seller.street} · {countItems(stop.items.length)}
                  </span>
                </span>
                <span className={stop.confirmed ? 'stop__status stop__status--confirmed' : 'stop__status'}>
                  {stop.confirmed ? 'Confirmed' : 'Pending'}
                </span>
              </Link>
            </li>
          ))}
        </ol>

        {/* Nothing tracks what has been carried home yet, so the count starts and stays at 0 */}
        <div className="all-set__card">
          <span>Home ready: 0 of {count}</span>
          <Link to="/starter-pack/van">
            {vanLinkLabel(plan.van)} <span aria-hidden="true">→</span>
          </Link>
        </div>

        <PageFooter>
          <Button to="/chats">Open chats</Button>
        </PageFooter>
      </div>
    </main>
  )
}
