import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Disc from '../components/Disc.jsx'
import HighlightCard from '../components/HighlightCard.jsx'
import ListRow from '../components/ListRow.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import useStarterPlan from '../useStarterPlan.js'
import { formatPrice } from '../data/format.js'
import { itemPictureUrl } from '../data/pictures.js'
import { getAllItems } from '../data/postedItems.js'
import {
  PACK_ISSUE,
  groupLabel,
  missingReason,
  packGroups,
  packLines,
  packSummary,
  packTotals,
  pickupDay,
  reserveLabel,
  reservePack,
} from '../data/starterPack.js'
import './Starter.css'

/** Starter Pack, step 3 of 3: the pack, grouped by neighbour, and "Reserve all". */
export default function StarterPack() {
  const navigate = useNavigate()
  const [plan, update, settings] = useStarterPlan()
  const [failed, setFailed] = useState(false)

  if (!plan.pack) return <Navigate to="/starter-pack" replace />

  const lines = packLines(plan.pack, getAllItems())
  const totals = packTotals(lines, plan.answers.budget)
  const groups = packGroups(lines)
  const missing = lines.filter((line) => !line.item)

  const reserveAll = () => {
    if (!reservePack(groups, pickupDay(plan.answers.moveIn))) {
      setFailed(true)
      return
    }
    update({ reserved: true })
    navigate('/starter-pack/all-set')
  }

  return (
    <main className="screen sub-screen starter">
      <ScreenHeader to={plan.source === 'guide' ? '/guide/summary' : '/starter-pack/essentials'} right={<span>3 / 3</span>} />

      <h1 className="visually-hidden">Your Starter Pack</h1>
      <div className="pack-card">
        <HighlightCard
          caption={
            <>
              <span>Your Starter Pack</span>
              <span>{PACK_ISSUE}</span>
            </>
          }
          figure={formatPrice(totals.total)}
        >
          <p className="pack-card__summary">{packSummary(totals)}</p>
        </HighlightCard>
      </div>

      {groups.map((group) => (
        <section key={group.sellerId} className="starter__group" aria-label={`From ${group.seller.name}`}>
          <SectionLabel>{groupLabel(group)}</SectionLabel>
          <ul className="pack__list">
            {group.items.map((item) => (
              <ListRow
                key={item.id}
                to={`/item/${item.id}`}
                leading={<Disc tint={item.tint} src={itemPictureUrl(item)} size={40} />}
                title={item.title}
                trailing={<span className="pack__price">{formatPrice(item.price)}</span>}
              />
            ))}
          </ul>
        </section>
      ))}

      {/* Only the happy path is drawn in the design: what was not found is listed plainly */}
      {missing.length > 0 && (
        <section className="starter__group" aria-label="Not found">
          <SectionLabel>Not found yet</SectionLabel>
          <ul className="pack__list">
            {missing.map((line) => (
              <ListRow
                key={line.need.id}
                dimmed
                title={line.need.label}
                trailing={<span className="pack__price">{missingReason(line, settings.radius)}</span>}
              />
            ))}
          </ul>
        </section>
      )}

      <PageFooter>
        {failed && (
          <p className="starter__error" role="alert">
            Could not reserve. Try again.
          </p>
        )}
        {plan.reserved ? (
          <Button to="/starter-pack/all-set">See your pickups</Button>
        ) : (
          <Button onClick={reserveAll} disabled={totals.found === 0}>
            {totals.found ? reserveLabel(totals.total) : 'Nothing to reserve'}
          </Button>
        )}
      </PageFooter>
    </main>
  )
}
