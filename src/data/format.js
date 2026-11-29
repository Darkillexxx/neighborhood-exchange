// Formatting shared by every screen: prices, distances, walking time, condition.

/** "€60", or "Free" for a price of zero. */
export function formatPrice(price) {
  return price === 0 ? 'Free' : `€${price}`
}

/** "Two-seater sofa.": the design ends a title with a period where it is the page title. */
export function formatTitle(title) {
  const text = title.trim()
  return /[.!?]$/.test(text) ? text : `${text}.`
}

/** "450 m" below one kilometre (rounded to 10 m), "1.1 km" from there on. */
export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toFixed(1)} km`
}

// The design pairs 450 m with "6 min walk" and 2 km with "≈ 25 min walk": 80 m a minute.
const WALK_METERS_PER_MINUTE = 80

/** "6 min walk"; never less than one minute. */
export function formatWalk(meters) {
  return `${Math.max(1, Math.round(meters / WALK_METERS_PER_MINUTE))} min walk`
}

/** "Good condition", but "Like new" and "Well used" read fine on their own. */
export function formatCondition(condition) {
  return condition === 'Good' ? 'Good condition' : condition
}
