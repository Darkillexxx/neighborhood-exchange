import { useState } from 'react'
import { Link } from 'react-router-dom'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import { illustrationUrl } from '../data/pictures.js'
import { ROOMS, exploredLabel, loadGuide, pickedIn } from '../data/rooms.js'
import './Guide.css'

/** "Where shall we start?": the six rooms as cards. */
export default function GuideRooms() {
  const [guide] = useState(loadGuide)

  return (
    <main className="screen sub-screen guide">
      <ScreenHeader to="/guide" right={<span>{exploredLabel(guide.visited)}</span>} />
      <ScreenTitle>Where shall we start?</ScreenTitle>

      <ul className="rooms">
        {ROOMS.map((room) => {
          const picked = pickedIn(room, guide.picked).length
          return (
            <li key={room.id}>
              <Link to={`/guide/room/${room.id}`} className="room-card">
                <span className="room-card__dot" style={{ '--room-tint': `var(--${room.tint})` }} aria-hidden="true" />
                <img className="room-card__picture" src={illustrationUrl(room.illustration)} alt="" loading="lazy" />
                <span className="room-card__name">{room.label}.</span>
                <span className="room-card__meta">
                  {/* the number of ideas is the number of things the room really lists */}
                  {picked > 0 ? `${picked} picked` : `${room.items.length} ideas`}
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>

      <Link to="/starter-pack/essentials" className="guide__skip">
        Or skip the tour and pick from a list <span aria-hidden="true">→</span>
      </Link>
    </main>
  )
}
