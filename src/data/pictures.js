// Where an item's picture comes from: the seller's photo, otherwise the
// illustration exported from Figma (looked up by file name without ".webp").

const ILLUSTRATIONS = import.meta.glob('../assets/illustrations/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** URL of an illustration, or undefined when it has not been exported. */
export function illustrationUrl(name) {
  return ILLUSTRATIONS[`../assets/illustrations/${name}.webp`]
}

// Photos in public/ are written as "/items/x.jpg". On GitHub Pages the app lives
// under /neighborhood-exchange/, so add that prefix (BASE_URL) in front.
export function photoUrl(path) {
  return path.startsWith('/') ? import.meta.env.BASE_URL + path.slice(1) : path
}

/** The item's photo if it has one, else its illustration. */
export function itemPictureUrl(item) {
  const photo = item.photos?.[0] ?? item.image
  return photo ? photoUrl(photo) : illustrationUrl(item.illustration)
}
