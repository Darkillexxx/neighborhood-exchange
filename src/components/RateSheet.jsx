import { useState } from 'react'
import BottomSheet from './BottomSheet.jsx'
import Button from './Button.jsx'
import ChipGroup from './ChipGroup.jsx'
import DotRating from './DotRating.jsx'
import TextField from './TextField.jsx'
import { RATING_TAGS, handoverTime } from '../data/handovers.js'
import { parseDay } from '../data/calendar.js'
import './RateSheet.css'

const TAG_OPTIONS = RATING_TAGS.map((tag) => ({ id: tag, label: tag }))

function RateForm({ handover, onSend }) {
  const [stars, setStars] = useState(0)
  const [tags, setTags] = useState([])
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const day = parseDay(handover.at.slice(0, 10)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

  const send = (event) => {
    event.preventDefault()
    setTried(true)
    if (stars) onSend({ stars, tags, note: note.trim() })
  }

  return (
    <form className="rate" onSubmit={send}>
      <p className="rate__caption">
        Handover · {day} · {handoverTime(handover.at)}
      </p>
      <h2 className="rate__title">
        How was it
        <br />
        with {handover.name}?
      </h2>
      <DotRating name="rating" label={`Rating for ${handover.name}`} value={stars} onChange={setStars} />
      {tried && !stars && (
        <p className="rate__error" role="alert">
          Pick 1 to 5 dots.
        </p>
      )}
      <ChipGroup label="What went well" options={TAG_OPTIONS} value={tags} onChange={setTags} multiple wrap />
      <TextField id="rate-note" label="Note (optional)" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
      <Button type="submit">Send rating</Button>
    </form>
  )
}

/** "How was it with Lena?" for one handover. A new form each time it opens. */
export default function RateSheet({ handover, onClose, onSend }) {
  return (
    <BottomSheet open={Boolean(handover)} onClose={onClose} title="Rate the handover">
      {handover && <RateForm key={handover.id} handover={handover} onSend={onSend} />}
    </BottomSheet>
  )
}
