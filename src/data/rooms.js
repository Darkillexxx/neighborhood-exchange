// The room-by-room guide: six rooms, the things each one usually needs and
// where their "+" hotspots sit on the room's illustration.
//
// Every item is a need for the Starter Pack matcher (starterPack.js):
// { id, label, price, find }, plus `hotspot` in percent of the picture.
// Adding a room here is enough: the screens are built from this list.

import { readJson, writeJson } from './storage.js'

const KEY = 'nx-guide'

// The five places the design puts hotspots on a room, in percent of the picture
const SLOTS = [
  { x: 38, y: 50 },
  { x: 75, y: 40 },
  { x: 27, y: 74 },
  { x: 61, y: 82 },
  { x: 88, y: 68 },
]

function room(id, label, tint, things) {
  return {
    id,
    label,
    tint, // the dot on the room's card
    illustration: `room-${id}`,
    items: things.map(([slug, itemLabel, price, find], index) => ({
      id: `${id}-${slug}`,
      label: itemLabel,
      price, // typical price; 0 = "often free"
      find, // pattern matched against listing titles
      hotspot: SLOTS[index],
    })),
  }
}

export const ROOMS = [
  room('living', 'Living room', 'yellow', [
    ['sofa', 'Sofa', 70, 'sofa'],
    ['floor-lamp', 'Floor lamp', 15, 'floor lamp'],
    ['coffee-table', 'Coffee table', 20, 'coffee table'],
    ['rug', 'Rug', 25, '\\brug\\b'],
    ['tv-stand', 'TV stand', 30, 'tv stand|sideboard'],
  ]),
  room('bedroom', 'Bedroom', 'sky', [
    ['bed', 'Bed', 60, '\\bbed\\b'],
    ['mattress', 'Mattress', 45, 'mattress'],
    ['wardrobe', 'Wardrobe', 40, 'wardrobe'],
    ['nightstand', 'Nightstand', 15, 'nightstand|bedside table'],
    ['bedside-lamp', 'Bedside lamp', 10, 'bedside lamp'],
  ]),
  room('kitchen', 'Kitchen', 'pink', [
    ['cookware', 'Cookware', 15, 'cookware|\\bpots?\\b|\\bpans?\\b'],
    ['kettle', 'Kettle', 8, 'kettle'],
    ['toaster', 'Toaster', 8, 'toaster'],
    ['microwave', 'Microwave', 25, 'microwave'],
    ['trash-bin', 'Trash bin', 5, '\\bbin\\b'],
  ]),
  room('bathroom', 'Bathroom', 'green', [
    ['mirror', 'Mirror', 12, 'mirror'],
    ['laundry-basket', 'Laundry basket', 5, 'laundry basket'],
    ['drying-rack', 'Drying rack', 8, 'drying rack'],
    ['storage-box', 'Storage box', 0, 'storage box'],
    ['bath-mat', 'Bath mat', 4, 'bath mat'],
  ]),
  room('dining', 'Dining', 'lilac', [
    ['table', 'Table', 35, 'dining table|kitchen table'],
    ['chairs', 'Two chairs', 20, '\\bchairs\\b'],
    ['tableware', 'Tableware', 10, 'tableware|plates'],
    ['mugs', 'Mugs', 0, '\\bmugs\\b'],
    ['bar-stool', 'Bar stool', 12, 'stool'],
  ]),
  room('balcony', 'Balcony', 'orange', [
    ['plants', 'Plants', 5, 'plant'],
    ['watering-can', 'Watering can', 3, 'watering can'],
    ['folding-chair', 'Folding chair', 10, 'folding chair'],
    ['string-lights', 'String lights', 6, 'string lights'],
  ]),
]

export function getRoom(id) {
  return ROOMS.find((r) => r.id === id)
}

/** The room after this one in the tour, or null on the last room. */
export function nextRoom(id) {
  return ROOMS[ROOMS.findIndex((r) => r.id === id) + 1] ?? null
}

/** "1 / 6": where the room is in the tour. */
export function roomPosition(id) {
  return `${ROOMS.findIndex((r) => r.id === id) + 1} / ${ROOMS.length}`
}

/** The things of a room the user picked. */
export function pickedIn(aRoom, picked) {
  return aRoom.items.filter((item) => picked.includes(item.id))
}

/** "0 of 6 explored", or "Tour done" once every room was opened. */
export function exploredLabel(visited) {
  const count = ROOMS.filter((r) => visited.includes(r.id)).length
  return count === ROOMS.length ? 'Tour done' : `${count} of ${ROOMS.length} explored`
}

/**
 * A room's row on the summary: what was picked ("Sofa, floor lamp") and what
 * it costs, or why there is nothing ("Nothing picked yet" for a room the user
 * opened, "Skipped" for one they did not).
 */
export function roomSummary(aRoom, { picked, visited }) {
  const items = pickedIn(aRoom, picked)
  if (items.length === 0) {
    return { count: 0, subtotal: 0, text: visited.includes(aRoom.id) ? 'Nothing picked yet' : 'Skipped' }
  }
  const names = items.map((item, index) => (index === 0 ? item.label : item.label.toLowerCase()))
  return { count: items.length, subtotal: items.reduce((sum, item) => sum + item.price, 0), text: names.join(', ') }
}

/** Everything picked, room after room: the needs handed to the Starter Pack matcher. */
export function guideNeeds({ picked }) {
  return ROOMS.flatMap((r) => pickedIn(r, picked))
}

/** How many things are picked and what they typically cost together. */
export function guideTotals(guide) {
  const needs = guideNeeds(guide)
  return { count: needs.length, total: needs.reduce((sum, need) => sum + need.price, 0) }
}

/** The filled part of the budget bar, from 0 to 1. */
export function budgetShare(total, budget) {
  return budget > 0 ? Math.min(1, total / budget) : 0
}

/** What is stored, without ids that no longer exist. */
export function normalizeGuide(stored) {
  const value = stored && typeof stored === 'object' ? stored : {}
  const list = (field) => (Array.isArray(value[field]) ? value[field] : [])
  const itemIds = ROOMS.flatMap((r) => r.items.map((item) => item.id))
  return {
    picked: list('picked').filter((id) => itemIds.includes(id)),
    visited: list('visited').filter((id) => ROOMS.some((r) => r.id === id)),
  }
}

export function loadGuide() {
  return normalizeGuide(readJson(KEY, null))
}

export function saveGuide(guide) {
  return writeJson(KEY, guide)
}
