// The 12 categories of the design ("All categories" and Home).
// `tint` is the name of a colour token in index.css (used as var(--tint)).
// `illustration` is a file name in src/assets/illustrations without ".png".
// `nearYou` is the design's mock count of listings within the search radius.

export const CATEGORIES = [
  { id: 'furniture', label: 'Furniture', tint: 'yellow', illustration: 'furniture-sofa', nearYou: 214 },
  { id: 'appliances', label: 'Appliances', tint: 'sky', illustration: 'appliance-washer', nearYou: 86 },
  { id: 'kitchen', label: 'Kitchen', tint: 'pink', illustration: 'kitchen-pot', nearYou: 153 },
  { id: 'lighting', label: 'Lighting', tint: 'green', illustration: 'home-lamp', nearYou: 97 },
  { id: 'bedroom', label: 'Bedroom', tint: 'lilac', illustration: 'furniture-bed', nearYou: 120 },
  { id: 'plants', label: 'Plants', tint: 'green', illustration: 'home-plant', nearYou: 64 },
  { id: 'electronics', label: 'Electronics', tint: 'sky', illustration: 'electronics-radio', nearYou: 75 },
  { id: 'books', label: 'Books', tint: 'orange', illustration: 'home-books', nearYou: 58 },
  { id: 'bikes', label: 'Bikes', tint: 'yellow', illustration: 'sports-bike', nearYou: 31 },
  { id: 'kids', label: 'Kids', tint: 'pink', illustration: 'kids-toy', nearYou: 40 },
  { id: 'sports', label: 'Sports', tint: 'lilac', illustration: 'sports-ball', nearYou: 27 },
  { id: 'free', label: 'Free', tint: 'orange', illustration: 'free-box', nearYou: 112 },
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

export function getCategory(id) {
  return CATEGORIES.find((category) => category.id === id)
}
