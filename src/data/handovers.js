// Handovers: things the user picked up from neighbours (seed data of the design,
// one Saturday after moving in) and their own listings they handed over (#20).

import { getItem } from './items.js'
import { getSeller } from './sellers.js'
import { formatDistance } from './format.js'
import { readJson, writeJson } from './storage.js'

const RATINGS_KEY = 'nx-ratings'

// `newPrice` is what the thing costs new and `weightKg` a typical weight;
// both are rough estimates for "Saved vs new" and "Kept in use".
export const PICKUPS = [
  {
    id: 'pickup-lena',
    sellerId: 'lena',
    at: '2026-11-14T10:00',
    items: [
      { itemId: 'bed', newPrice: 180, weightKg: 80 },
      { itemId: 'desk-and-chair', newPrice: 120, weightKg: 35 },
    ],
  },
  {
    id: 'pickup-jonas',
    sellerId: 'jonas',
    at: '2026-11-14T12:30',
    items: [
      { itemId: 'two-seater-sofa', newPrice: 190, weightKg: 75 },
      { itemId: 'table-lamp', newPrice: 25, weightKg: 3 },
      { itemId: 'moving-boxes', newPrice: 25, weightKg: 9 },
    ],
  },
  {
    id: 'pickup-amira',
    sellerId: 'amira',
    at: '2026-11-14T15:00',
    items: [{ itemId: 'cookware', newPrice: 40, weightKg: 8 }],
  },
]

// The neighbour the user chatted with last, offered first in "Who picked it up?".
// Chats come with #16; until then this stands in for them.
export const RECENT_CHAT = { name: 'Ana', tint: 'green', day: '2026-11-19' }

/** A pickup with its seller and items filled in, as the screens use it. */
function pickupEntry(pickup) {
  const items = pickup.items.map((line) => ({ ...line, item: getItem(line.itemId) }))
  const seller = getSeller(pickup.sellerId)
  return {
    id: pickup.id,
    kind: 'pickup',
    at: pickup.at,
    name: seller.name,
    tint: seller.tint,
    items,
    total: items.reduce((sum, line) => sum + line.item.price, 0),
    distance: Math.max(...items.map((line) => line.item.distance)),
  }
}

/** One of the user's listings marked as handed over, in the same shape. */
function soldEntry(item) {
  const to = item.handedOverTo ?? { name: 'Not through kiez' }
  return {
    id: `sold-${item.id}`,
    kind: 'sold',
    at: item.handedOverAt,
    name: to.name,
    tint: to.tint ?? 'green',
    items: [{ itemId: item.id, item }],
    total: item.price,
    rateable: to.kind === 'chat' || to.kind === 'kiez',
  }
}

/** Everything handed over, newest first. `myListings` are the user's posted items. */
export function getHandovers(myListings = [], pickups = PICKUPS) {
  const sold = myListings.filter((item) => item.status === 'gone' && item.handedOverAt).map(soldEntry)
  return [...pickups.map(pickupEntry), ...sold].sort((a, b) => b.at.localeCompare(a.at))
}

/** Totals for the You hub and the story: only what the user picked up counts. */
export function pickupStats(handovers) {
  const pickups = handovers.filter((h) => h.kind === 'pickup')
  const lines = pickups.flatMap((h) => h.items)
  const spent = lines.reduce((sum, line) => sum + line.item.price, 0)
  const newTotal = lines.reduce((sum, line) => sum + (line.newPrice ?? line.item.price), 0)
  return {
    items: lines.length,
    spent,
    savedVsNew: Math.max(0, newTotal - spent),
    neighbours: new Set(pickups.map((h) => h.name)).size,
    weightKg: lines.reduce((sum, line) => sum + (line.weightKg ?? 0), 0),
    maxDistance: pickups.length ? Math.max(...pickups.map((h) => h.distance)) : 0,
    days: [...new Set(pickups.map((h) => h.at.slice(0, 10)))],
  }
}

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']

/** "Six", "Three": numbers up to twelve as a word, larger ones as digits. */
export function numberWord(n) {
  return WORDS[n] ?? String(n)
}

function weekday(isoDay) {
  return new Date(`${isoDay}T12:00`).toLocaleDateString('en-GB', { weekday: 'long' })
}

/** The texts built from the totals, for the Handovers page and the story poster. */
export function handoverTexts(stats) {
  const things = stats.items === 1 ? 'thing' : 'things'
  const neighbours = stats.neighbours === 1 ? 'neighbour' : 'neighbours'
  return {
    subline: stats.items ? `${numberWord(stats.items)} ${things} found a new home.` : 'Nothing picked up yet.',
    kept: `of furniture, from ${numberWord(stats.neighbours).toLowerCase()} ${neighbours} within ${formatDistance(stats.maxDistance)}.`,
    story: [
      `${stats.items} ${things}.`,
      `${stats.neighbours} ${neighbours}.`,
      stats.days.length === 1 ? `One ${weekday(stats.days[0])}.` : `${numberWord(stats.days.length)} days.`,
    ],
  }
}

/** Handovers grouped by day ("Saturday, 14 Nov"), in the order they come. */
export function groupByDay(handovers) {
  const groups = []
  for (const handover of handovers) {
    const day = handover.at.slice(0, 10)
    const group = groups.find((g) => g.day === day)
    if (group) group.items.push(handover)
    else {
      const date = new Date(`${day}T12:00`)
      const label = `${weekday(day)}, ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
      groups.push({ day, label, items: [handover] })
    }
  }
  return groups
}

/** "10:00" from a stored time. */
export function handoverTime(at) {
  return at.slice(11, 16)
}

export const RATING_TAGS = ['On time', 'As described', 'Friendly', 'Helped carry', 'Clean']

export function loadRatings() {
  const stored = readJson(RATINGS_KEY, {})
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {}
}

export function saveRating(ratings, handoverId, rating) {
  const next = { ...ratings, [handoverId]: rating }
  return writeJson(RATINGS_KEY, next) ? next : null
}
