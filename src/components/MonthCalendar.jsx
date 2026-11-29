import { useEffect, useRef, useState } from 'react'
import { addDays, longDay, monthWeeks, parseDay } from '../data/calendar.js'
import './MonthCalendar.css'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const KEY_STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/**
 * Month calendar with previous / next month. The selected day is a black circle;
 * days in `marked` ({ iso: count }) get an orange dot, described by `markText(count)`.
 * Arrow keys move the selection, also into the next or previous month.
 */
export default function MonthCalendar({ value, onChange, marked = {}, markText = String }) {
  const start = parseDay(value)
  const [shown, setShown] = useState({ year: start.getFullYear(), month: start.getMonth() })
  const grid = useRef(null)
  const moved = useRef(false)

  // After a key press, keep focus on the newly selected day
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    grid.current?.querySelector('[aria-pressed="true"]')?.focus()
  }, [value, shown])

  const show = (offset) => {
    const date = new Date(shown.year, shown.month + offset, 1)
    setShown({ year: date.getFullYear(), month: date.getMonth() })
  }

  const select = (iso) => {
    const date = parseDay(iso)
    setShown({ year: date.getFullYear(), month: date.getMonth() })
    onChange(iso)
  }

  const onKeyDown = (event) => {
    const step = KEY_STEPS[event.key]
    if (!step) return
    event.preventDefault()
    moved.current = true
    select(addDays(value, step))
  }

  const title = new Date(shown.year, shown.month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button type="button" className="calendar__nav" onClick={() => show(-1)} aria-label="Previous month">
          ←
        </button>
        <h2 className="calendar__title" aria-live="polite">
          {title}
        </h2>
        <button type="button" className="calendar__nav" onClick={() => show(1)} aria-label="Next month">
          →
        </button>
      </div>

      <table className="calendar__grid" ref={grid} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {WEEKDAYS.map((day) => (
              <th key={day} scope="col" className="calendar__weekday">
                {day.charAt(0)}
                <span className="visually-hidden">{day.slice(1)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(shown.year, shown.month).map((week, w) => (
            <tr key={w}>
              {week.map((iso, d) => (
                <td key={iso ?? `blank-${d}`}>
                  {iso && (
                    <button
                      type="button"
                      className="calendar__day"
                      aria-pressed={iso === value}
                      // one tab stop: the selected day, or the 1st when it is in another month
                      tabIndex={iso === value || (!value.startsWith(iso.slice(0, 7)) && iso.endsWith('-01')) ? 0 : -1}
                      aria-label={marked[iso] ? `${longDay(iso)}, ${markText(marked[iso])}` : longDay(iso)}
                      onClick={() => onChange(iso)}
                    >
                      {Number(iso.slice(8))}
                      {marked[iso] && <span className="calendar__mark" aria-hidden="true" />}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="visually-hidden" aria-live="polite">
        Selected: {longDay(value)}
      </p>
    </div>
  )
}
