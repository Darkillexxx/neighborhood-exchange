// The 12 categories of the design ("All categories" and Home).
// `tint` is the name of a colour token in index.css (used as var(--tint)).
// `illustration` is a file name in src/assets/illustrations without ".png".
// `nearYou` is the design's mock count of listings within the search radius.

export const CATEGORIES = [
  { id: 'furniture', label: 'Furniture', tint: 'yellow', illustration: 'furniture-sofa', nearYou: 214 },
  { id: 'appliances', label: 'Appliances', tint: 'sky', illustration: 'appliance-washer', nearYou: 86 },
  { id: 'kitchen', label: 'Kitchen', tint: 'pink', illustration: 'kitchen-pot', nearYou: 153 },
  { id: 'lighting', label: 'Lighting', tint: 'green', illustration: 'home-lamp', nearYou: 97 },
  { id: 'bedroom', label: 'Bedroom', tint: 'lilac', illustration: 'bedding-bed', nearYou: 120 },
  { id: 'plants', label: 'Plants', tint: 'green', illustration: 'garden-plant', nearYou: 64 },
  { id: 'electronics', label: 'Electronics', tint: 'sky', illustration: 'computer-laptop', nearYou: 75 },
  { id: 'books', label: 'Books', tint: 'orange', illustration: 'books', nearYou: 58 },
  { id: 'bikes', label: 'Bikes', tint: 'yellow', illustration: 'bike', nearYou: 31 },
  { id: 'kids', label: 'Kids', tint: 'pink', illustration: 'toys-teddy', nearYou: 40 },
  { id: 'sports', label: 'Sports', tint: 'lilac', illustration: 'sports-basketball', nearYou: 27 },
  { id: 'free', label: 'Free', tint: 'orange', illustration: 'free-gift', nearYou: 112 },
]

/** Sub-filters on a category page. Only Furniture has them in the design. */
export const SUBCATEGORIES = {
  furniture: [
    { id: 'sofas', label: 'Sofas' },
    { id: 'beds', label: 'Beds' },
    { id: 'tables', label: 'Tables' },
  ],
}

/** The chips above Nearby (and today's Home): All, Furniture, Appliances, Free. */
export const QUICK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'furniture', label: 'Furniture' },
  { id: 'appliances', label: 'Appliances' },
  { id: 'free', label: 'Free' },
]

/** The four category rows on Home. */
export const HOME_CATEGORY_IDS = ['furniture', 'appliances', 'kitchen', 'lighting']

/** Listings near the user across all categories: the "1,077 near you" of All categories. */
export function totalNearYou(categories = CATEGORIES) {
  return categories.reduce((sum, category) => sum + category.nearYou, 0)
}

/**
 * The chips on a category page: All, the category's sub-filters, Free.
 * The Free category has none: everything in it is free already.
 */
export function categoryFilters(categoryId) {
  if (categoryId === 'free') return []
  return [{ id: 'all', label: 'All' }, ...(SUBCATEGORIES[categoryId] ?? []), { id: 'free', label: 'Free' }]
}

export function getCategory(id) {
  return CATEGORIES.find((category) => category.id === id)
}
