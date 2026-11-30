import { useState } from 'react'
import BottomSheet from './BottomSheet.jsx'
import Button from './Button.jsx'
import RadioRow from './RadioRow.jsx'
import { shortDay } from '../data/calendar.js'
import { loadChats, recentBuyer } from '../data/chats.js'
import './HandedOverSheet.css'

const BUYERS = {
  kiez: { kind: 'kiez', name: 'Someone on kiez' },
  outside: { kind: 'outside', name: 'Not through kiez' },
}

/** "Who picked it up?", opened by "Sold" on a listing. */
export default function HandedOverSheet({ item, onClose, onConfirm }) {
  // The neighbour who asked about a listing last is offered first
  const [buyer] = useState(() => recentBuyer(loadChats()))
  const [choice, setChoice] = useState(buyer ? 'chat' : 'kiez')

  const options = [
    buyer && { id: 'chat', title: buyer.name, sub: `Chatted · ${shortDay(buyer.day)}` },
    { id: 'kiez', title: 'Someone else on kiez', sub: 'Choose from your chats' },
    { id: 'outside', title: 'Not through kiez', sub: 'We’ll just close the listing' },
  ].filter(Boolean)

  const confirm = () => onConfirm(choice === 'chat' ? { kind: 'chat', name: buyer.name, tint: buyer.tint } : BUYERS[choice])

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
            {options.map((option) => (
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
          <Button onClick={confirm}>Mark as handed over</Button>
        </>
      )}
    </BottomSheet>
  )
}
