// The "Updates" feed (You · Notifications). Seed data until there is a backend;
// which ones are read is stored in this browser.

import { readJson, writeJson } from './storage.js'

const READ_KEY = 'nx-notifications-read'

// `minutesAgo` keeps the feed fresh: "2 min" stays "2 min" on every visit.
// `tint` is the colour token of the type dot, `to` where the row leads.
export const NOTIFICATIONS = [
  { id: 'pickup-jonas', type: 'pickup', tint: 'green', title: 'Jonas accepted your pickup', sub: 'Armchair · tomorrow 10:00', minutesAgo: 2, to: '/chats/jonas' },
  { id: 'drop-floor-lamp', type: 'price-drop', tint: 'orange', title: 'Price drop: Floor lamp is now €12', sub: 'Sara · was €15', minutesAgo: 60, to: '/you/saved' },
  { id: 'question-ana', type: 'question', tint: 'lilac', title: 'Ana asked about your listing', sub: '“Is it still available?”', minutesAgo: 190, to: '/chats/selling-ana' },
  { id: 'nearby-kitchen', type: 'nearby', tint: 'sky', title: '4 new kitchen things near you', sub: 'Within your radius', minutesAgo: 60 * 26, to: '/nearby?view=list' },
  { id: 'message-lena', type: 'message', tint: 'pink', title: 'Lena: the bed is ready from 10:00', sub: 'Weserstraße', minutesAgo: 60 * 30, to: '/chats/lena' },
  { id: 'pack-complete', type: 'pack', tint: 'yellow', title: 'Your Starter Pack is 6 of 6', sub: '€170 · 3 neighbours', minutesAgo: 60 * 24 * 4, to: '/starter-pack/pack' },
]

/** The seed with real times, newest first. */
export function getNotifications(now = new Date()) {
  return NOTIFICATIONS.map((n) => ({ ...n, at: new Date(now.getTime() - n.minutesAgo * 60000) })).sort((a, b) => b.at - a.at)
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function daysBetween(earlier, later) {
  return Math.round((startOfDay(later) - startOfDay(earlier)) / 86400000)
}

/** "Today" and "Earlier" groups; a group with nothing in it is left out. */
export function groupNotifications(list, now = new Date()) {
  const today = list.filter((n) => daysBetween(n.at, now) === 0)
  const earlier = list.filter((n) => daysBetween(n.at, now) !== 0)
  return [
    { id: 'today', label: 'Today', items: today },
    { id: 'earlier', label: 'Earlier', items: earlier },
  ].filter((group) => group.items.length > 0)
}

/** "2 min", "1 h", "Yesterday", "Mon", then "14 Nov" after a week. */
export function relativeTime(at, now = new Date()) {
  const minutes = Math.max(1, Math.floor((now - at) / 60000))
  const days = daysBetween(at, now)
  if (days === 0) return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h`
  if (days === 1) return 'Yesterday'
  if (days < 7) return at.toLocaleDateString('en-GB', { weekday: 'short' })
  return at.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export function loadReadIds() {
  const stored = readJson(READ_KEY, [])
  return Array.isArray(stored) ? stored : []
}

export function saveReadIds(ids) {
  return writeJson(READ_KEY, ids)
}

/** Where a row leads. Without a pack there is no pack screen to open, so the pack row starts the matching. */
export function notificationTarget(n, hasPack) {
  return n.type === 'pack' && !hasPack ? '/starter-pack/finding' : n.to
}

/** The read list with one more id, without duplicates. */
export function withRead(readIds, id) {
  return readIds.includes(id) ? readIds : [...readIds, id]
}
