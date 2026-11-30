import { useState } from 'react'
import BottomSheet from './BottomSheet.jsx'
import Button from './Button.jsx'
import ChipGroup from './ChipGroup.jsx'
import { PICK_TIMES, pickDays } from '../data/chats.js'
import './PickTimeSheet.css'

const TIMES = PICK_TIMES.map((time) => ({ id: time, label: time }))

/**
 * "Pick a time.": a day and a time for the pickup, sent as a new proposal.
 * Starts on `day` and `time` (the proposal being changed). Give it a new `key`
 * when it should start over from another proposal.
 */
export default function PickTimeSheet({ open, name, day: startDay, time: startTime, onClose, onSend }) {
  const [days] = useState(() => pickDays(startDay))
  const [day, setDay] = useState(() => (days.some((option) => option.id === startDay) ? startDay : days[0].id))
  const [time, setTime] = useState(startTime)

  return (
    <BottomSheet open={open} onClose={onClose} title="Pick a time">
      <p className="pick-time__caption">Pickup with {name}</p>
      <h2 className="pick-time__title">Pick a time.</h2>
      <ChipGroup label="Day" options={days} value={day} onChange={setDay} wrap />
      <ChipGroup label="Time" options={TIMES} value={time} onChange={setTime} wrap />
      <p className="pick-time__note">{name} still has to accept the new time.</p>
      <Button onClick={() => onSend({ day, time })}>Send new time</Button>
    </BottomSheet>
  )
}
