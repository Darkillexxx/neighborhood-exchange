// Book a van: transport for the pickup day of a reserved Starter Pack.
// There is no rental partner yet; the choice is only stored with the plan.

import { parseDay, shortDay } from './calendar.js'
import { formatDistance } from './format.js'
import { tripMeters } from './starterPack.js'

// `book` starts the button ("Book van · €19"), `booked` is what "All set" shows afterwards
export const VAN_OPTIONS = [
  { id: 'van', title: 'Small van · 2 h', note: 'Fits a sofa and a bed', price: 19, book: 'Book van', booked: 'Small van' },
  { id: 'bike', title: 'Cargo bike · 2 h', note: 'Boxes, lamps, small things', price: 9, book: 'Book cargo bike', booked: 'Cargo bike' },
  { id: 'helpers', title: 'Van + two helpers', note: 'They carry, you point', price: 45, book: 'Book van and helpers', booked: 'Van and helpers' },
]

export const DEFAULT_VAN = 'van'

export function getVanOption(id) {
  return VAN_OPTIONS.find((option) => option.id === id)
}

/** "Book van · €19": the button follows the chosen option. */
export function bookLabel(option) {
  return `${option.book} · €${option.price}`
}

/** The link on "All set": "Van from €19" (the small van), or what is booked: "Small van booked · €19". */
export function vanLinkLabel(bookedId) {
  const booked = getVanOption(bookedId)
  if (booked) return `${booked.booked} booked · €${booked.price}`
  // the cargo bike is cheaper, but it is not a van
  return `Van from €${getVanOption(DEFAULT_VAN).price}`
}

/** "14:00" → "15:00" */
function hourLater(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return `${String((hours + 1) % 24).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

/**
 * The route of the day: every pickup with its time, then home an hour after
 * the last one. `stops` come from packStops, `home` is the user's new address.
 */
export function vanRoute(stops, home) {
  if (stops.length === 0) return []
  return [
    ...stops.map((stop) => ({ id: stop.sellerId, tint: stop.seller.tint, label: `${stop.seller.name} · ${stop.seller.street}`, time: stop.time })),
    { id: 'home', tint: 'ink', label: `Home · ${home}`, time: hourLater(stops.at(-1).time) },
  ]
}

// Loading at a stop takes about half an hour; a van in the city makes about 10 km in an hour
const HOURS_PER_STOP = 0.5
const KM_PER_HOUR = 10

/** "4.7 km · about 2 h": the length of the trip and a rough time for it. */
export function routeSummary(stops) {
  const meters = tripMeters(stops)
  const hours = Math.max(1, Math.round(stops.length * HOURS_PER_STOP + meters / 1000 / KM_PER_HOUR))
  return `${formatDistance(meters)} · about ${hours} h`
}

/** "Sat, 14 Nov" for the header. */
export function routeDay(day) {
  return `${parseDay(day).toLocaleDateString('en-GB', { weekday: 'short' })}, ${shortDay(day)}`
}
