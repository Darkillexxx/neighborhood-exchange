import { useState } from 'react'
import BottomSheet from './BottomSheet.jsx'
import Button from './Button.jsx'
import RadioRow from './RadioRow.jsx'
import { RECENT_CHAT } from '../data/handovers.js'
import { shortDay } from '../data/calendar.js'
import './HandedOverSheet.css'

const OPTIONS = [
  { id: 'chat', title: RECENT_CHAT.name, sub: `Chatted · ${shortDay(RECENT_CHAT.day)}` },
  { id: 'kiez', title: 'Someone else on kiez', sub: 'Choose from your chats' },
  { id: 'outside', title: 'Not through kiez', sub: 'We’ll just close the listing' },
]

const BUYERS = {
  chat: { kind: 'chat', name: RECENT_CHAT.name, tint: RECENT_CHAT.tint },
  kiez: { kind: 'kiez', name: 'Someone on kiez' },
  outside: { kind: 'outside', name: 'Not through kiez' },
}

/** "Who picked it up?", opened by "Sold" on a listing. */
export default function HandedOverSheet({ item, onClose, onConfirm }) {
  const [choice, setChoice] = useState('chat')

  return (
    <BottomSheet open={Boolean(item)} onClose={onClose} title="Who picked it up?">
      {item && (
        <>
          <p className="handed-over__caption">
            {item.title} · {item.price === 0 ? 'Free' : `€${item.price}`}
          </p>
          <h2 className="handed-over__title">
            Who picked
            <br />
            it up?
          </h2>
          <div role="radiogroup" aria-label="Who picked it up" className="handed-over__options">
            {OPTIONS.map((option) => (
              <RadioRow
                key={option.id}
                name="picked-up-by"
                value={option.id}
                checked={choice === option.id}
                onChange={setChoice}
                title={option.title}
                sub={option.sub}
              />
            ))}
          </div>
          <Button onClick={() => onConfirm(BUYERS[choice])}>Mark as handed over</Button>
        </>
      )}
    </BottomSheet>
  )
}
