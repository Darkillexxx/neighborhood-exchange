// Search: matching, recent searches and the texts of the "no results" state.

import { sortByDistance } from './items.js'
import { RADIUS_MAX, formatRadius, isWithinRadius } from './map.js'
import { readJson, writeJson } from './storage.js'

const RECENT_KEY = 'nx-recent-searches'
const ALERTS_KEY = 'nx-search-alerts'

export const RECENT_MAX = 6

// What a first visit starts with, so the screen looks like the design
export const DEFAULT_RECENT = ['desk', 'kettle', 'mirror']

/**
 * Items whose title contains the text, at most `radius` metres away, nearest first.
 * An empty text finds nothing: the screen shows the recent searches instead.
 */
export function searchItems(items, { query = '', radius = Infinity } = {}) {
  const text = query.trim().toLowerCase()
  if (!text) return []
  return sortByDistance(items.filter((item) => item.title.toLowerCase().includes(text) && isWithinRadius(item, radius)))
}

/** The recent list with `query` first: no duplicates (whatever the case), at most RECENT_MAX. */
export function addRecent(recent, query) {
  const text = query.trim()
  if (!text) return recent
  const rest = recent.filter((old) => old.toLowerCase() !== text.toLowerCase())
  return [text, ...rest].slice(0, RECENT_MAX)
}

/** The next whole kilometre above `radius` (1 km → 2 km), or null at the largest radius. */
export function widerRadius(radius) {
  if (radius >= RADIUS_MAX) return null
  return Math.min(RADIUS_MAX, (Math.floor(radius / 1000) + 1) * 1000)
}

/**
 * The texts of the "no results" state, built from what was looked for:
 * a search `query`, or the `filter` chip or category that is on ("Free", "Sofas").
 * `wider` is the radius the button widens to, null when there is none.
 */
export function noResultsTexts({ query = '', filter = '', radius }) {
  const search = query.trim()
  const within = `within ${formatRadius(radius)}`
  const wider = widerRadius(radius)
  const isFree = !search && filter.toLowerCase() === 'free'

  let title = `Nothing ${within}.`
  if (search) title = `Nothing for “${search}” ${within}.`
  else if (isFree) title = `Nothing free ${within}.`
  else if (filter) title = `No ${filter.toLowerCase()} ${within}.`

  const advice = wider
    ? 'Try a wider radius, or we can tell you when something turns up.'
    : 'This is the widest search. We can tell you when something turns up.'

  return {
    // also the key the "Tell me when it appears" switch is stored under
    key: (search || filter || 'all').toLowerCase(),
    title,
    text: isFree ? `Free things go fast, usually within a day. ${advice}` : advice,
    wider,
    widen: wider ? `Widen to ${formatRadius(wider)}` : null,
  }
}

export function loadRecent() {
  const stored = readJson(RECENT_KEY, null)
  return Array.isArray(stored) ? stored.filter((text) => typeof text === 'string') : DEFAULT_RECENT
}

export function saveRecent(recent) {
  return writeJson(RECENT_KEY, recent)
}

/** Which searches the user wants to hear about: { free: true }. Only stored for now. */
export function loadAlerts() {
  const stored = readJson(ALERTS_KEY, {})
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {}
}

export function saveAlerts(alerts) {
  return writeJson(ALERTS_KEY, alerts)
}
