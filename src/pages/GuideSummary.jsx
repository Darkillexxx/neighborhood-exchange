import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import ListRow from '../components/ListRow.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import useStarterPlan from '../useStarterPlan.js'
import { illustrationUrl } from '../data/pictures.js'
import { ROOMS, budgetShare, exploredLabel, guideTotals, loadGuide, roomSummary } from '../data/rooms.js'
import { countItems } from '../data/starterPack.js'
import './Guide.css'

/** "Your home, room by room.": what was picked in each room, against the budget. */
export default function GuideSummary() {
  const navigate = useNavigate()
  const [guide] = useState(loadGuide)
  const [plan, update] = useStarterPlan()
  const totals = guideTotals(guide)
  const { budget } = plan.answers

  // The pack is matched from the rooms' picks instead of the essentials list
  const find = () => {
    update({ source: 'guide' })
    navigate('/starter-pack/finding')
  }

  return (
    <main className="screen sub-screen guide">
      <ScreenHeader to="/guide/rooms" right={<span>{exploredLabel(guide.visited)}</span>} />
      <ScreenTitle>Your home, room by room.</ScreenTitle>

      <ul className="guide__rooms">
        {ROOMS.map((room) => {
          const summary = roomSummary(room, guide)
          return (
            <ListRow
              key={room.id}
              leading={<img className="guide__thumb" src={illustrationUrl(room.illustration)} alt="" loading="lazy" />}
              title={room.label}
              sub={summary.text}
              trailing={
                summary.count > 0 ? (
                  `€${summary.subtotal}`
                ) : (
                  <Button size="small" variant="secondary" to={`/guide/room/${room.id}`} aria-label={`Add things to ${room.label}`}>
                    Add
                  </Button>
                )
              }
            />
          )
        })}
      </ul>

      <section className="guide-total" aria-label="Total">
        <p className="guide-total__caption">{countItems(totals.count)} · about</p>
        <div className="guide-total__row">
          <p className="guide-total__figure">€{totals.total}</p>
          <p className="guide-total__budget">of €{budget} budget</p>
        </div>
        <div className="guide-total__bar" style={{ '--share': budgetShare(totals.total, budget) }} />
      </section>

      <PageFooter>
        <Button onClick={find} disabled={totals.count === 0}>
          {totals.count ? `Find my pack · ${countItems(totals.count)}` : 'Pick something first'}
        </Button>
      </PageFooter>
    </main>
  )
}
