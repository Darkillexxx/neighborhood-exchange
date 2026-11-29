// Items the user posted, and their unfinished draft, kept in this browser
// (localStorage) until we have a backend. Every read and write is wrapped:
// storage can be full or switched off, and the app should keep working.

import { ITEMS } from './items.js'
import { formatPostedAgo, normalizeCondition } from './listing.js'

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

/** The user's own items first (newest first), then everyone else's. */
export function getAllItems() {
  return [...loadPostedItems(), ...ITEMS]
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
