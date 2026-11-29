// The Starter Pack: the user's answers about the move, what they need, and
// the matcher that finds a listing for every need within the radius and budget.
//
// A need: { id, label, price, find }. `price` is the typical price shown on
// the tile (0 = "often free"); `find` is a pattern matched against listing titles.
// The room-by-room guide feeds its picks to the same matcher as needs.

import { isoDay, shortDay } from './calendar.js'
import { comingSaturday, ensureChat, latestProposal, loadChats, proposeTime, saveChats } from './chats.js'
import { formatDistance, formatPrice } from './format.js'
import { sortByDistance } from './items.js'
import { formatRadius, isWithinRadius, itemOffset } from './map.js'
import { reserve } from './reservations.js'
import { getSeller } from './sellers.js'
import { readJson, writeJson } from './storage.js'
import { CURRENT_USER } from './user.js'

const KEY = 'nx-starter-pack'

export const BUDGET_MIN = 100
export const BUDGET_MAX = 600
export const BUDGET_STEP = 10
export const BUDGET_DEFAULT = 350

export const HOME_TYPES = [
  { id: 'wg', label: 'WG room' },
  { id: 'studio', label: 'Studio' },
  { id: 'flat', label: 'Flat' },
  { id: 'family', label: 'Family' },
]

// The eight tiles of step 2. `illustration` and `tint` are for the tile's disc.
export const ESSENTIALS = [
  { id: 'bed', label: 'Bed', price: 60, find: '\\bbed\\b', illustration: 'bedding-bed', tint: 'yellow' },
  { id: 'sofa', label: 'Sofa', price: 70, find: 'sofa', illustration: 'furniture-sofa', tint: 'sky' },
  { id: 'lamp', label: 'Lamp', price: 10, find: 'lamp', illustration: 'home-lamp', tint: 'pink' },
  { id: 'cookware', label: 'Cookware', price: 15, find: 'cookware|\\bpots?\\b|\\bpans?\\b', illustration: 'kitchen-pot', tint: 'green' },
  { id: 'work', label: 'Work setup', price: 40, find: 'desk and chair|desk chair|\\bdesk$', illustration: 'computer-laptop', tint: 'lilac' },
  { id: 'boxes', label: 'Boxes', price: 0, find: 'boxes', illustration: 'other-box', tint: 'orange' },
  { id: 'washer', label: 'Washer', price: 120, find: 'wash', illustration: 'appliance-washer', tint: 'yellow' },
  { id: 'plants', label: 'Plants', price: 10, find: 'plant', illustration: 'garden-plant', tint: 'sky' },
]

// The six tiles that are ticked on the design
export const DEFAULT_ESSENTIALS = ['bed', 'sofa', 'lamp', 'cookware', 'work', 'boxes']

// Pickup times sellers offer when a pack is reserved, one seller after another
export const PICKUP_SLOTS = ['10:00', '11:30', '14:00', '15:30', '17:00']

// The pack card says "Issue 01"; whether that is a running number is still open
export const PACK_ISSUE = 'Issue 01'

/** "about €60", or "often free" for a need that usually costs nothing. */
export function typicalPrice(need) {
  return need.price ? `about €${need.price}` : 'often free'
}

/** The chosen essentials as needs, in the order of the tiles. */
export function essentialsByIds(ids) {
  return ESSENTIALS.filter((need) => ids.includes(need.id))
}

export function clampBudget(budget) {
  return Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, Math.round(budget / BUDGET_STEP) * BUDGET_STEP))
}

/**
 * Picks a listing for every need: the nearest one that matches, is still free
 * (or already reserved by the user), lies within `radius` metres and fits what
 * is left of the budget. A listing is used for one need only.
 * @returns {{ need: object, item: object | null, reason: null | 'none' | 'budget' }[]}
 *   one line per need, in order; `reason` says why nothing was picked:
 *   'none' = nothing like it nearby, 'budget' = only things that cost too much
 */
export function buildPack(items, needs, { budget, radius }) {
  const pool = sortByDistance(
    items.filter((item) => !item.mine && (item.status === 'available' || item.reservedBy === 'me') && isWithinRadius(item, radius)),
  )
  return needs.reduce(
    ({ lines, left, used }, need) => {
      const pattern = new RegExp(need.find, 'i')
      const candidates = pool.filter((item) => !used.includes(item.id) && pattern.test(item.title))
      const item = candidates.find((candidate) => candidate.price <= left)
      if (!item) return { lines: [...lines, { need, item: null, reason: candidates.length ? 'budget' : 'none' }], left, used }
      return { lines: [...lines, { need, item, reason: null }], left: left - item.price, used: [...used, item.id] }
    },
    { lines: [], left: budget, used: [] },
  ).lines
}

/** The numbers on the pack card. */
export function packTotals(lines, budget) {
  const found = lines.filter((line) => line.item)
  const total = found.reduce((sum, line) => sum + line.item.price, 0)
  return { found: found.length, wanted: lines.length, total, underBudget: budget - total }
}

/** "6 of 6 found · €180 under budget" */
export function packSummary({ found, wanted, underBudget }) {
  return `${found} of ${wanted} found · ${underBudget > 0 ? `€${underBudget} under budget` : 'right on budget'}`
}

/** Why a need has no listing, for its row on the pack screen. */
export function missingReason(line, radius) {
  return line.reason === 'budget' ? 'Over budget' : `Nothing within ${formatRadius(radius)}`
}

/**
 * The found listings grouped by seller, nearest seller first:
 * [{ sellerId, seller, items, distance, total }]. One group is one pickup.
 */
export function packGroups(lines) {
  const found = lines.filter((line) => line.item).map((line) => line.item)
  return [...new Set(found.map((item) => item.sellerId))]
    .map((sellerId) => {
      const items = found.filter((item) => item.sellerId === sellerId)
      return {
        sellerId,
        seller: getSeller(sellerId),
        items,
        distance: Math.min(...items.map((item) => item.distance)),
        total: items.reduce((sum, item) => sum + item.price, 0),
      }
    })
    .sort((a, b) => a.distance - b.distance)
}

/** "Lena · 600 m · Moving out 20 Nov" above a seller's items. */
export function groupLabel(group) {
  const parts = [group.seller.name, formatDistance(group.distance), group.seller.moveOut && `Moving out ${shortDay(group.seller.moveOut)}`]
  return parts.filter(Boolean).join(' · ')
}

/** The pack as it is stored: needs keep their texts, listings are ids. */
export function storePack(lines) {
  return lines.map(({ need, item, reason }) => ({
    need: { id: need.id, label: need.label, price: need.price },
    itemId: item?.id ?? null,
    reason,
  }))
}

/** A stored pack with its listings looked up again; one that disappeared counts as not found. */
export function packLines(stored, items) {
  return stored.map(({ need, itemId, reason }) => {
    const item = items.find((candidate) => candidate.id === itemId) ?? null
    return { need, item, reason: item ? null : (reason ?? 'none') }
  })
}

/** The day new pickups are offered for: the move-in day, or the coming Saturday once that has passed. */
export function pickupDay(moveIn, now = new Date()) {
  return moveIn >= isoDay(now) ? moveIn : comingSaturday(now)
}

/**
 * The chats after reserving a pack: every seller has a chat that covers the
 * reserved things, and a seller without a pickup proposal offers the next free slot.
 */
export function planPickups(chats, groups, day, now = new Date()) {
  return groups.reduce((list, group, index) => {
    const withChat = ensureChat(
      list,
      group.sellerId,
      group.items.map((item) => item.id),
    )
    const chat = withChat.find((c) => c.role === 'buying' && c.sellerId === group.sellerId)
    if (latestProposal(chat)) return withChat
    const taken = withChat.map((c) => latestProposal(c)).filter((proposal) => proposal?.day === day).map((proposal) => proposal.time)
    const time = PICKUP_SLOTS.find((slot) => !taken.includes(slot)) ?? PICKUP_SLOTS.at(-1)
    // index keeps the message ids apart when several are made in the same millisecond
    return proposeTime(withChat, chat.id, { from: 'them', day, time, place: group.seller.street }, new Date(now.getTime() + index))
  }, chats)
}

/**
 * The pickups of a reserved pack in the order of the day:
 * each group with its chat, day, time and whether the time is accepted by both.
 */
export function packStops(groups, chats) {
  return groups
    .map((group) => {
      const chat = chats.find((c) => c.role === 'buying' && c.sellerId === group.sellerId)
      const proposal = chat && latestProposal(chat)
      return { ...group, chatId: chat?.id ?? null, day: proposal?.day ?? '', time: proposal?.time ?? '', confirmed: Boolean(proposal?.accepted) }
    })
    .sort((a, b) => `${a.day} ${a.time}`.localeCompare(`${b.day} ${b.time}`))
}

/** Metres from home to every stop in order and back home, as the crow flies. */
export function tripMeters(stops) {
  const home = { x: 0, y: 0 }
  const points = [home, ...stops.map((stop) => itemOffset(stop.items[0])), home]
  return Math.round(points.slice(1).reduce((sum, point, i) => sum + Math.hypot(point.x - points[i].x, point.y - points[i].y), 0))
}

function joinNames(names) {
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

/** "Lena, Jonas and Amira have your request. One trip, 4.7 km." */
export function allSetSummary(stops) {
  const names = stops.map((stop) => stop.seller.name)
  return `${joinNames(names)} ${names.length === 1 ? 'has' : 'have'} your request. One trip, ${formatDistance(tripMeters(stops))}.`
}

/** "2 items", "1 item" */
export function countItems(count) {
  return `${count} ${count === 1 ? 'item' : 'items'}`
}

/** "Reserve all · €170" */
export function reserveLabel(total) {
  return `Reserve all · ${formatPrice(total)}`
}

/** What the flow starts with: the user's postcode and Kiez, and their move-in day. */
export function planDefaults(settings) {
  return { address: `${CURRENT_USER.postcode} ${settings.neighbourhood}`, moveIn: settings.movedIn }
}

/** The stored plan over the defaults; anything missing or broken falls back. */
export function normalizePlan(stored, defaults) {
  const value = stored && typeof stored === 'object' ? stored : {}
  const answers = value.answers && typeof value.answers === 'object' ? value.answers : {}
  return {
    answers: {
      address: typeof answers.address === 'string' ? answers.address : defaults.address,
      moveIn: /^\d{4}-\d{2}-\d{2}$/.test(answers.moveIn ?? '') ? answers.moveIn : defaults.moveIn,
      homeType: HOME_TYPES.some((type) => type.id === answers.homeType) ? answers.homeType : 'flat',
      budget: Number.isFinite(answers.budget) ? clampBudget(answers.budget) : BUDGET_DEFAULT,
      essentials: Array.isArray(answers.essentials)
        ? ESSENTIALS.filter((need) => answers.essentials.includes(need.id)).map((need) => need.id)
        : DEFAULT_ESSENTIALS,
    },
    // where the needs come from: the essentials list, or the room-by-room guide
    source: value.source === 'guide' ? 'guide' : 'list',
    pack: Array.isArray(value.pack) ? value.pack : null,
    reserved: value.reserved === true,
    van: typeof value.van === 'string' ? value.van : null,
  }
}

export function loadPlan(defaults) {
  return normalizePlan(readJson(KEY, null), defaults)
}

export function savePlan(plan) {
  return writeJson(KEY, plan)
}

/**
 * "Reserve all": marks the pack's things as reserved for the user and makes
 * sure every seller has a chat with a pickup time.
 * @returns {boolean} false when the browser refused to store it
 */
export function reservePack(groups, day, now = new Date()) {
  if (!reserve(groups.flatMap((group) => group.items.map((item) => item.id)))) return false
  return saveChats(planPickups(loadChats(now), groups, day, now))
}
