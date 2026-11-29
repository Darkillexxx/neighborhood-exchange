import {
  Baby,
  BedDouble,
  Bike,
  BookOpen,
  CookingPot,
  Dumbbell,
  Gift,
  Lamp,
  PackageOpen,
  Sofa,
  Sprout,
  Tv,
  WashingMachine,
} from 'lucide-react'
import './ItemImage.css'

// Illustrations exported from Figma, looked up by file name (without ".webp")
const ILLUSTRATIONS = import.meta.glob('../assets/illustrations/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

// Shown while an item's illustration has not been exported yet
const CATEGORY_ICONS = {
  furniture: Sofa,
  appliances: WashingMachine,
  kitchen: CookingPot,
  lighting: Lamp,
  bedroom: BedDouble,
  plants: Sprout,
  electronics: Tv,
  books: BookOpen,
  bikes: Bike,
  kids: Baby,
  sports: Dumbbell,
  free: Gift,
}

// Photos in public/ are written as "/items/x.jpg". On GitHub Pages the app lives
// under /neighborhood-exchange/, so add that prefix (BASE_URL) in front.
function photoUrl(path) {
  return path.startsWith('/') ? import.meta.env.BASE_URL + path.slice(1) : path
}

/**
 * The picture of an item: the seller's photo when there is one, otherwise the
 * item's illustration on its tint. `className` sets the size and shape.
 */
export default function ItemImage({ item, iconSize = 56, className = '' }) {
  const photo = item.photos?.[0] ?? item.image
  if (photo) {
    return <img className={className} src={photoUrl(photo)} alt={item.title} loading="lazy" />
  }

  const illustration = ILLUSTRATIONS[`../assets/illustrations/${item.illustration}.webp`]
  const Icon = CATEGORY_ICONS[item.category] ?? PackageOpen

  return (
    // The outer element takes the caller's size and shape; the inner one centres the picture
    <div className={className} role="img" aria-label={item.title}>
      <div className="item-image" style={{ '--item-tint': `var(--${item.tint})` }}>
        {illustration ? (
          <img className="item-image__illustration" src={illustration} alt="" loading="lazy" />
        ) : (
          <Icon size={iconSize} strokeWidth={1.25} aria-hidden="true" />
        )}
      </div>
    </div>
  )
}
