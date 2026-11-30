import Button from '../components/Button.jsx'
import { ROOMS } from '../data/rooms.js'
import './Guide.css'

/** The intro of the room-by-room guide: a full blue screen with the floor plan. */
export default function Guide() {
  return (
    <main className="guide-intro">
      <div className="guide-intro__bar">
        <span>Starter Pack</span>
        <span>{ROOMS.length} rooms · 2 min</span>
      </div>
      <span className="guide-intro__plan" aria-hidden="true" />
      <h1 className="guide-intro__title">Walk through your new home.</h1>
      <p className="guide-intro__text">
        Room by room, tap what is missing.
        <br />
        We find it all second-hand nearby.
      </p>
      <Button variant="on-colour" to="/guide/rooms">
        Start the tour
      </Button>
    </main>
  )
}
