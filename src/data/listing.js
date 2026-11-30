// Rules for the Sell flow, kept apart from the screens so they can be tested.

import { CURRENT_USER } from './user.js'
import { getCategory } from './categories.js'
import { addDays, isoDay } from './calendar.js'

export const MAX_PHOTOS = 8
export const TITLE_MAX = 60
export const DESCRIPTION_MAX = 500
export const PRICE_MAX = 10000
export const PICKUP_MAX = 60

// The category chips of step 1. Tint and fallback illustration come from categories.js.
export const POST_CATEGORIES = ['furniture', 'lighting', 'kitchen', 'appliances'].map((id) => {
  const { label, tint, illustration } = getCategory(id)
  return { id, label, tint, illustration }
})

// "Similar lamps nearby go for €6 to €12."
const HINT_NOUNS = { furniture: 'furniture', lighting: 'lamps', kitchen: 'kitchen things', appliances: 'appliances' }

export const CONDITIONS = ['Like new', 'Good', 'Well used']

// Names the previous version stored ("Good condition", "Used") mapped to today's
const LEGACY_CONDITIONS = { 'Good condition': 'Good', Used: 'Well used' }

/** Today's name for a condition, also for drafts and listings saved by the previous version. */
export function normalizeCondition(condition) {
  return LEGACY_CONDITIONS[condition] ?? (CONDITIONS.includes(condition) ? condition : 'Good')
}

/**
 * A new, empty form. `mode` is "sale" or "free" (Give away).
 * The item is available for a week unless the user picks another day.
 */
export function emptyDraft(now = new Date()) {
  return {
    photos: [],
    title: '',
    category: 'furniture',
    condition: 'Good',
    mode: 'sale',
    price: '',
    description: '',
    pickupArea: `Near ${CURRENT_USER.street}`,
    availableUntil: addDays(isoDay(now), 7),
    inStarterPacks: true,
  }
}

/** Step 1, "What are you passing on?": title and photos. */
export function validateWhat(draft) {
  const errors = {}
  if (draft.title.trim().length < 3) {
    errors.title = 'Add a title of at least 3 characters.'
  }
  if (draft.photos.length > MAX_PHOTOS) {
    errors.photos = `You can add up to ${MAX_PHOTOS} photos.`
  }
  return errors
}

/** Step 2, "Name your price.": price, pickup area and the last day. */
export function validatePrice(draft, now = new Date()) {
  const errors = {}
  if (draft.mode === 'sale') {
    const price = Number(draft.price)
    if (draft.price === '' || !Number.isInteger(price) || price < 1) {
      errors.price = 'Enter a price in euros, or choose Give away free.'
    } else if (price > PRICE_MAX) {
      errors.price = `The price can be at most €${PRICE_MAX}.`
    }
  }
  const area = (draft.pickupArea ?? '').trim()
  if (!area) errors.pickupArea = 'Say roughly where the pickup is, e.g. a street.'
  else if (area.length > PICKUP_MAX) errors.pickupArea = `Use at most ${PICKUP_MAX} characters.`
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.availableUntil ?? '')) {
    errors.availableUntil = 'Pick the last day it can be picked up.'
  } else if (draft.availableUntil < isoDay(now)) {
    errors.availableUntil = 'Pick a day from today on.'
  }
  return errors
}

/** Both steps together. An empty object means the listing can be posted. */
export function validateListing(draft, now = new Date()) {
  return { ...validateWhat(draft), ...validatePrice(draft, now) }
}

/** The price after a tap on "−" or "+", kept between €1 and the maximum. */
export function stepPrice(price, delta) {
  const current = Number(price) || 0
  return String(Math.min(PRICE_MAX, Math.max(1, current + delta)))
}

/**
 * "Similar lamps nearby go for €6 to €12." from other people's items in the
 * same category, or null when there are none to compare with.
 */
export function priceHint(items, category) {
  const prices = items
    .filter((item) => !item.mine && item.category === category && item.price > 0)
    .map((item) => item.price)
  if (prices.length === 0) return null
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const noun = HINT_NOUNS[category] ?? 'things'
  return min === max ? `Similar ${noun} nearby go for about €${min}.` : `Similar ${noun} nearby go for €${min} to €${max}.`
}

/** Keeps only digits, so the price field never holds letters or decimals. */
export function cleanPrice(text) {
  return text.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 5)
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}

/**
 * Turns a valid form into an item shaped like the ones in data/items.js.
 * The item belongs to the user (`mine: true`) and sits at their location.
 * @param {ReturnType<typeof emptyDraft>} draft
 * @param {{ now?: Date, id?: string }} [options]
 */
export function createListing(draft, { now = new Date(), id } = {}) {
  const category = POST_CATEGORIES.find((c) => c.id === draft.category) ?? POST_CATEGORIES[0]
  const title = draft.title.trim()

  return {
    id: id ?? `my-${slugify(title) || 'item'}-${now.getTime()}`,
    mine: true,
    area: CURRENT_USER.neighbourhood,
    title,
    price: draft.mode === 'free' ? 0 : Number(draft.price),
    category: category.id,
    distance: 0,
    bearing: 0,
    status: 'available',
    tags: [],
    postedAgo: 'Just listed',
    postedAt: now.toISOString(),
    condition: normalizeCondition(draft.condition),
    description: draft.description.trim(),
    pickupArea: draft.pickupArea.trim(),
    availableUntil: draft.availableUntil,
    inStarterPacks: draft.inStarterPacks,
    seller: { name: 'You', since: now.getFullYear() },
    photos: draft.photos,
    illustration: category.illustration,
    tint: category.tint,
  }
}

/** Fills the form with an item the user posted earlier, to edit it. */
export function draftFromItem(item, now = new Date()) {
  const empty = emptyDraft(now)
  return {
    photos: item.photos ?? (item.image ? [item.image] : []),
    title: item.title,
    // listings from the previous version can have a category that is no chip any more
    category: POST_CATEGORIES.some((c) => c.id === item.category) ? item.category : empty.category,
    condition: normalizeCondition(item.condition),
    mode: item.price === 0 ? 'free' : 'sale',
    price: item.price === 0 ? '' : String(item.price),
    description: item.description ?? '',
    pickupArea: item.pickupArea ?? empty.pickupArea,
    availableUntil: item.availableUntil ?? empty.availableUntil,
    inStarterPacks: item.inStarterPacks ?? empty.inStarterPacks,
  }
}

/**
 * The item after the user edited it: new fields from the form, but the same
 * id, posting time, seller and place, so links and saved hearts keep working.
 */
export function applyDraft(item, draft) {
  const changed = createListing(draft, { id: item.id, now: new Date(item.postedAt) })
  return {
    ...changed,
    seller: item.seller,
    area: item.area,
    status: item.status ?? changed.status,
    editedAt: new Date().toISOString(),
  }
}

/**
 * "Just listed", "3 hours ago", "Yesterday" or "4 days ago" for a posting time.
 * @param {string} postedAt ISO date
 * @param {Date} [now]
 */
export function formatPostedAgo(postedAt, now = new Date()) {
  const minutes = Math.floor((now - new Date(postedAt)) / 60000)
  if (Number.isNaN(minutes) || minutes < 60) return 'Just listed'
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`
  const days = Math.floor(hours / 24)
  return days === 1 ? 'Yesterday' : `${days} days ago`
}
