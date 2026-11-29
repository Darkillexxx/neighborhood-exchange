// The month calendar of Settings · Move-in day.

import { SELLERS } from './sellers.js'

/** "2026-11-14" for a local date, without time-zone shifts. */
export function isoDay(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(iso, days) {
  const date = parseDay(iso)
  date.setDate(date.getDate() + days)
  return isoDay(date)
}

/**
 * The weeks of a month, Monday first. Days outside the month are null.
 * @param {number} year
 * @param {number} month 0 = January
 * @returns {(string | null)[][]} iso days
 */
export function monthWeeks(year, month) {
  const first = new Date(year, month, 1)
  const lead = (first.getDay() + 6) % 7 // Monday = 0
  const count = new Date(year, month + 1, 0).getDate()
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => isoDay(new Date(year, month, i + 1))),
  ]
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
}

/** How many neighbours move out on each day: { "2026-11-20": 2, ... } */
export function moveOutCounts(sellers = SELLERS) {
  return sellers.reduce((counts, seller) => {
    if (!seller.moveOut) return counts
    return { ...counts, [seller.moveOut]: (counts[seller.moveOut] ?? 0) + 1 }
  }, {})
}

/** Neighbours moving out in the seven days before `iso` (not on the day itself). */
export function movingOutWeekBefore(iso, sellers = SELLERS) {
  const from = addDays(iso, -7)
  return sellers.filter((s) => s.moveOut && s.moveOut >= from && s.moveOut < iso).length
}

/** "14 Nov" for the settings row, "Saturday, 14 November" for screen readers. */
export function shortDay(iso) {
  return parseDay(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** "Saturday" */
export function weekdayName(iso) {
  return parseDay(iso).toLocaleDateString('en-GB', { weekday: 'long' })
}

export function longDay(iso) {
  return `${weekdayName(iso)}, ${parseDay(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`
}
