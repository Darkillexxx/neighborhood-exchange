// The seller page: texts of the moving-out sale, "Take all" and "Follow".

import { parseDay, shortDay } from './calendar.js'
import { formatPrice } from './format.js'
import { canReserve } from './reservations.js'
import { readJson, writeJson } from './storage.js'

const FOLLOWING_KEY = 'nx-following'

/** What "Take all" would reserve: the seller's things nobody has yet. */
export function takeAll(items) {
  const open = items.filter(canReserve)
  return {
    ids: open.map((item) => item.id),
    count: open.length,
    total: open.reduce((sum, item) => sum + item.price, 0),
  }
}

/** "Take all 4 · €93", or what to say when nothing is left. */
export function takeAllLabel({ count, total }) {
  return count ? `Take all ${count} · ${formatPrice(total)}` : 'Nothing left to take'
}

/** The card at the top of the seller page. Only some neighbours are moving out. */
export function saleTexts(seller) {
  if (!seller.moveOut) {
    return { caption: 'Neighbour', title: `${seller.name} sells from ${seller.street}.`, text: 'Pickup around the corner.' }
  }
  const weekday = parseDay(seller.moveOut).toLocaleDateString('en-GB', { weekday: 'long' })
  return {
    caption: 'Moving-out sale',
    title: `${seller.name} moves out on ${shortDay(seller.moveOut)}.`,
    text: `Everything must go by ${weekday}.`,
  }
}

function handovers(count) {
  return `${count} ${count === 1 ? 'handover' : 'handovers'}`
}

/**
 * The mono line under a seller's name on the item page:
 * "Moving out 20 Nov · 12 handovers". The user's own listings carry a
 * `seller` with only a name and a year.
 */
export function sellerMeta(seller) {
  if (seller.handovers === undefined) return seller.since ? `Neighbour since ${seller.since}` : 'Your listing'
  const first = seller.moveOut ? `Moving out ${shortDay(seller.moveOut)}` : seller.street
  return `${first} · ${handovers(seller.handovers)}`
}

/** The line on the seller's own page: "Sonnenallee · 12 handovers". */
export function sellerPlace(seller) {
  return `${seller.street} · ${handovers(seller.handovers)}`
}

/** Ids of the sellers the user follows. Only stored for now. */
export function loadFollowing() {
  const stored = readJson(FOLLOWING_KEY, [])
  return Array.isArray(stored) ? stored : []
}

export function saveFollowing(ids) {
  return writeJson(FOLLOWING_KEY, ids)
}
