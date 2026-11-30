// Things the user reserved, kept in this browser until there is a backend.
// The listings themselves are constants, so a reservation is stored as an id
// and applied on top of them wherever items are read (getAllItems).

import { readJson, writeJson } from './storage.js'

const KEY = 'nx-reserved'

/** True when the user can reserve it: not their own listing, and nobody has it yet. */
export function canReserve(item) {
  return !item.mine && item.status === 'available'
}

/**
 * The items with the user's reservations applied: `status: 'reserved'` and
 * `reservedBy: 'me'`. Items that are gone or reserved by someone else stay as they are.
 */
export function withReservations(items, reservedIds) {
  return items.map((item) =>
    reservedIds.includes(item.id) && item.status === 'available' ? { ...item, status: 'reserved', reservedBy: 'me' } : item,
  )
}

/** The reserved ids with more ids added, each only once. */
export function addReserved(reservedIds, ids) {
  return [...new Set([...reservedIds, ...ids])]
}

/** "Reserved for you", "Reserved" or "Gone"; null while the item is available. */
export function statusLabel(item) {
  if (item.status === 'gone') return 'Gone'
  if (item.status === 'reserved') return item.reservedBy === 'me' ? 'Reserved for you' : 'Reserved'
  return null
}

export function loadReserved() {
  const stored = readJson(KEY, [])
  return Array.isArray(stored) ? stored : []
}

/**
 * Reserves the items for the user. Reserving the same item twice changes nothing.
 * @returns {boolean} false when the browser refused to store it
 */
export function reserve(ids) {
  return writeJson(KEY, addReserved(loadReserved(), ids))
}
