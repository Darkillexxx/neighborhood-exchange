import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import PageFooter from '../components/PageFooter.jsx'
import RadioRow from '../components/RadioRow.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import useStarterPlan from '../useStarterPlan.js'
import { loadChats } from '../data/chats.js'
import { getAllItems } from '../data/postedItems.js'
import { packGroups, packLines, packStops } from '../data/starterPack.js'
import { DEFAULT_VAN, VAN_OPTIONS, bookLabel, getVanOption, routeDay, routeSummary, vanRoute } from '../data/van.js'
import './Starter.css'

/** "Get it home in one trip.": the route of the pickup day and how to carry it. */
export default function StarterVan() {
  const navigate = useNavigate()
  const [plan, update] = useStarterPlan()
  const [chats] = useState(loadChats)
  const [choice, setChoice] = useState(plan.van ?? DEFAULT_VAN)

  const stops = plan.pack && plan.reserved ? packStops(packGroups(packLines(plan.pack, getAllItems())), chats) : []
  if (stops.length === 0) return <Navigate to="/starter-pack/pack" replace />

  // No confirmation screen is drawn: back to "All set", which then shows what is booked
  const book = () => {
    update({ van: choice })
    navigate('/starter-pack/all-set')
  }

  return (
    <main className="screen sub-screen starter van">
      <ScreenHeader to="/starter-pack/all-set" right={<span>{routeDay(stops[0].day)}</span>} />
      <ScreenTitle>Get it home in one trip.</ScreenTitle>

      <section className="van__route" aria-label="Route">
        <ol className="van__stops">
          {vanRoute(stops, plan.answers.address).map((point) => (
            <li key={point.id} className="van__stop">
              <span className="van__dot" style={{ '--stop-tint': `var(--${point.tint})` }} aria-hidden="true" />
              <span className="van__place">{point.label}</span>
              <span className="van__time">{point.time}</span>
            </li>
          ))}
        </ol>
        <p className="van__summary">{routeSummary(stops)}</p>
      </section>

      <div role="radiogroup" aria-label="Transport" className="van__options">
        {VAN_OPTIONS.map((option) => (
          <RadioRow
            key={option.id}
            name="van-option"
            value={option.id}
            checked={choice === option.id}
            onChange={setChoice}
            title={option.title}
            sub={option.note}
            trailing={`€${option.price}`}
          />
        ))}
      </div>
      <p className="van__note">Booked through a rental partner, paid in the app.</p>

      <PageFooter>
        <Button onClick={book}>{bookLabel(getVanOption(choice))}</Button>
      </PageFooter>
    </main>
  )
}
