import { useState } from 'react'
import Avatar from '../components/Avatar.jsx'
import Button from '../components/Button.jsx'
import HighlightCard from '../components/HighlightCard.jsx'
import RateSheet from '../components/RateSheet.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import { formatPrice } from '../data/format.js'
import { loadPostedItems } from '../data/postedItems.js'
import {
  getHandovers,
  groupByDay,
  handoverTexts,
  handoverTime,
  loadRatings,
  pickupStats,
  saveRating,
} from '../data/handovers.js'
import './Handovers.css'

export default function Handovers() {
  const [handovers] = useState(() => getHandovers(loadPostedItems()))
  const [ratings, setRatings] = useState(loadRatings)
  const [rating, setRating] = useState(null)
  const stats = pickupStats(handovers)
  const texts = handoverTexts(stats)
  const itemCount = handovers.reduce((sum, h) => sum + h.items.length, 0)

  const send = (value) => {
    const next = saveRating(ratings, rating.id, value)
    if (next) setRatings(next)
    setRating(null)
  }

  return (
    <main className="screen sub-screen handovers">
      <ScreenHeader to="/you" right={<span>{itemCount} items</span>} />
      <ScreenTitle>Handovers.</ScreenTitle>
      <p className="sub-screen__lead">{texts.subline}</p>

      {groupByDay(handovers).map((group) => (
        <section key={group.day} className="handovers__day">
          <SectionLabel>{group.label}</SectionLabel>
          <ol className="handovers__list">
            {group.items.map((h) => {
              const rated = ratings[h.id]
              const amount = h.kind === 'sold' ? `+${formatPrice(h.total)}` : formatPrice(h.total)
              return (
                <li key={h.id} className="handover">
                  <Avatar name={h.name} tint={h.tint} size={44} />
                  <div className="handover__text">
                    <p className="handover__who">
                      {h.name} <span className="handover__amount">{amount}</span>
                    </p>
                    <p className="handover__items">
                      {handoverTime(h.at)} · {h.items.map((line) => line.item.title).join(', ')}
                    </p>
                  </div>
                  {rated ? (
                    <span className="handover__rated" aria-label={`Rated ${rated.stars} of 5`}>
                      {'●'.repeat(rated.stars)}
                      <span className="handover__rated-off">{'●'.repeat(5 - rated.stars)}</span>
                    </span>
                  ) : (
                    (h.kind === 'pickup' || h.rateable) && (
                      <Button variant="secondary" size="small" onClick={() => setRating(h)}>
                        Rate<span className="visually-hidden"> {h.name}</span>
                      </Button>
                    )
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      ))}

      {stats.items > 0 && (
        <HighlightCard tone="green" caption="Kept in use" figure={`≈ ${stats.weightKg} kg`}>
          <p className="handovers__kept">{texts.kept}</p>
        </HighlightCard>
      )}

      <div className="handovers__share">
        <Button variant="secondary" to="/you/handovers/story">
          Share your story
        </Button>
      </div>

      <RateSheet handover={rating} onClose={() => setRating(null)} onSend={send} />
    </main>
  )
}
