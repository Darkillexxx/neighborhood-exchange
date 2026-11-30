// Items the user posted, and their unfinished draft, kept in this browser
// (localStorage) until we have a backend. Every read and write is wrapped:
// storage can be full or switched off, and the app should keep working.

import { ITEMS } from './items.js'
import { formatPostedAgo, normalizeCondition } from './listing.js'
import { loadReserved, withReservations } from './reservations.js'

const ITEMS_KEY = 'nx-posted-items'
const DRAFT_KEY = 'nx-post-draft'

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

/** @returns {boolean} false when the browser refused to store it (e.g. photos too big) */
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

const TINTS = ['yellow', 'blue', 'sky', 'pink', 'green', 'lilac', 'orange']

/**
 * Brings a listing saved by an earlier version of the app into today's shape:
 * distance in metres instead of `distanceKm`, a colour token instead of a hex tint,
 * a `photos` list instead of a single `image`, and today's condition names.
 */
export function normalizeStoredItem(item) {
  return {
    ...item,
    distance: item.distance ?? Math.round((item.distanceKm ?? 0) * 1000),
    tint: TINTS.includes(item.tint) ? item.tint : 'green',
    photos: item.photos ?? (item.image ? [item.image] : []),
    status: item.status ?? 'available',
    tags: item.tags ?? [],
    condition: normalizeCondition(item.condition),
  }
}

/** The user's items, newest first, with an up-to-date "3 hours ago". */
export function loadPostedItems() {
  const stored = read(ITEMS_KEY, [])
  return (Array.isArray(stored) ? stored : []).map((item) => ({
    ...normalizeStoredItem(item),
    postedAgo: formatPostedAgo(item.postedAt),
  }))
}

/**
 * The user's own items first (newest first), then everyone else's, with the
 * user's reservations applied.
 */
export function getAllItems() {
  return [...loadPostedItems(), ...withReservations(ITEMS, loadReserved())]
}

export function addPostedItem(item) {
  return write(ITEMS_KEY, [item, ...loadPostedItems()])
}

/** Replaces the user's item that has the same id. */
export function updatePostedItem(item) {
  return write(
    ITEMS_KEY,
    loadPostedItems().map((old) => (old.id === item.id ? item : old)),
  )
}

export function removePostedItem(id) {
  return write(
    ITEMS_KEY,
    loadPostedItems().filter((item) => item.id !== id),
  )
}

export function loadDraft() {
  const draft = read(DRAFT_KEY, null)
  return draft && { ...draft, condition: normalizeCondition(draft.condition) }
}

export function saveDraft(draft) {
  return write(DRAFT_KEY, draft)
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    // nothing to clear
  }
}

// My listings: the three tabs and the item status each one shows
export const LISTING_TABS = [
  { id: 'live', label: 'Live', status: 'available' },
  { id: 'reserved', label: 'Reserved', status: 'reserved' },
  { id: 'handed-over', label: 'Handed over', status: 'gone' },
]

/** How many listings each tab has: { live: 1, reserved: 0, 'handed-over': 0 } */
export function countByTab(items) {
  return Object.fromEntries(LISTING_TABS.map((tab) => [tab.id, items.filter((item) => item.status === tab.status).length]))
}

/**
 * The listing after "Mark as handed over". `to` says who picked it up:
 * { kind: 'chat' | 'kiez' | 'outside', name, tint? }.
 */
export function markHandedOver(item, to, now = new Date()) {
  return { ...item, status: 'gone', handedOverTo: to, handedOverAt: now.toISOString().slice(0, 16) }
}

/**
 * Views, saves and chats of a listing. There is no tracking yet, so these are
 * mock numbers that stay the same for the same listing.
 */
export function listingStats(item) {
  const seed = [...item.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return { views: 12 + (seed % 40), saves: seed % 5, chats: seed % 3 }
}
