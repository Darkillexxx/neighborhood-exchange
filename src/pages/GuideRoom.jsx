import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import Button from '../components/Button.jsx'
import CheckToggle from '../components/CheckToggle.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import { illustrationUrl } from '../data/pictures.js'
import { getRoom, loadGuide, nextRoom, pickedIn, roomPosition, saveGuide } from '../data/rooms.js'
import { toggleInList } from '../data/selection.js'
import { typicalPrice } from '../data/starterPack.js'
import './Guide.css'

/** One room of the tour. Data-driven: every room of rooms.js uses this screen. */
function Room({ room }) {
  // Opening a room counts as exploring it
  const [guide, setGuide] = useState(() => {
    const loaded = loadGuide()
    if (loaded.visited.includes(room.id)) return loaded
    const visited = { ...loaded, visited: [...loaded.visited, room.id] }
    saveGuide(visited)
    return visited
  })
  // The thing whose tooltip is shown: the last one tapped, the first one to begin with
  const [shownId, setShownId] = useState(room.items[0].id)

  const shown = room.items.find((item) => item.id === shownId)
  const picked = pickedIn(room, guide.picked)
  const next = nextRoom(room.id)

  // Hotspots and list rows call the same function, so they cannot disagree
  const toggle = (id) => {
    const changed = { ...guide, picked: toggleInList(guide.picked, id) }
    setGuide(changed)
    saveGuide(changed)
    setShownId(id)
  }

  return (
    <main className="screen sub-screen guide">
      <ScreenHeader to="/guide/rooms" label="Rooms" right={<span>{roomPosition(room.id)}</span>} />
      <div>
        <ScreenTitle>{room.label}.</ScreenTitle>
        <p className="guide__hint">Tap what you still need.</p>
      </div>

      <div className="room-picture">
        <img src={illustrationUrl(room.illustration)} alt={`Drawing of a ${room.label.toLowerCase()} with a spot for each thing`} />
        {room.items.map((item) => (
          <CheckToggle
            key={item.id}
            size="hotspot"
            className="room-picture__spot"
            style={{ left: `${item.hotspot.x}%`, top: `${item.hotspot.y}%` }}
            checked={guide.picked.includes(item.id)}
            onChange={() => toggle(item.id)}
            label={`${item.label}, ${typicalPrice(item)}`}
          />
        ))}
        {/* the same text is the hotspot's accessible name */}
        <span className="room-picture__tip" style={{ '--tip-x': `${shown.hotspot.x}%`, top: `${shown.hotspot.y}%` }} aria-hidden="true">
          {shown.label} · {typicalPrice(shown)}
        </span>
      </div>

      <section className="guide__list" aria-labelledby="room-things">
        <div className="guide__list-head">
          <SectionLabel>
            <span id="room-things">In this room</span>
          </SectionLabel>
          <p className="guide__count" role="status">
            {picked.length} picked
          </p>
        </div>
        <ul className="room-things">
          {room.items.map((item) => (
            <li key={item.id} className="room-thing">
              <CheckToggle checked={guide.picked.includes(item.id)} onChange={() => toggle(item.id)} label={`${item.label}, ${typicalPrice(item)}`} />
              <span className="room-thing__name" aria-hidden="true">
                {item.label}
              </span>
              <span className="room-thing__price" aria-hidden="true">
                {typicalPrice(item)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <PageFooter>
        <Button to={next ? `/guide/room/${next.id}` : '/guide/summary'}>
          {next ? `Next: ${next.label}` : 'See all rooms'} <span aria-hidden="true">→</span>
        </Button>
      </PageFooter>
    </main>
  )
}

export default function GuideRoom() {
  const { id } = useParams()
  const room = getRoom(id)
  if (!room) return <Navigate to="/guide/rooms" replace />
  // the key starts each room with its own state when "Next" changes the address
  return <Room key={room.id} room={room} />
}
