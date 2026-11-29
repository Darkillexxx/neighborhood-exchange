import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { ITEMS, filterItems, getItem, itemSeller, sortByDistance } from './items.js'
import { CATEGORIES, SUBCATEGORIES } from './categories.js'
import { SELLERS } from './sellers.js'

const SOFA = { id: 'sofa', title: 'Two-seater sofa', price: 60, category: 'furniture', subcategory: 'sofas', distance: 450 }
const TABLE = { id: 'table', title: 'Coffee table', price: 20, category: 'furniture', subcategory: 'tables', distance: 900 }
const BOXES = { id: 'boxes', title: 'Moving boxes', price: 0, category: 'free', distance: 450 }
const WASHER = { id: 'washer', title: 'Washing machine', price: 120, category: 'appliances', distance: 800 }
const KETTLE = { id: 'kettle', title: 'Kettle', price: 0, category: 'kitchen', distance: 300 }
const ALL = [SOFA, TABLE, BOXES, WASHER, KETTLE]

describe('filterItems', () => {
  test('returns every item for the "all" category and an empty search', () => {
    expect(filterItems(ALL, { query: '', category: 'all' })).toEqual(ALL)
  })

  test('needs no filter at all', () => {
    expect(filterItems(ALL)).toEqual(ALL)
  })

  test('keeps only the items of the chosen category', () => {
    expect(filterItems(ALL, { category: 'appliances' })).toEqual([WASHER])
  })

  test('narrows a category with a sub-filter', () => {
    expect(filterItems(ALL, { category: 'furniture', subcategory: 'tables' })).toEqual([TABLE])
  })

  test('treats "free" as a price filter across categories', () => {
    expect(filterItems(ALL, { category: 'free' })).toEqual([BOXES, KETTLE])
  })

  test('"free" inside a category keeps only what costs nothing there', () => {
    expect(filterItems(ALL, { category: 'kitchen', free: true })).toEqual([KETTLE])
    expect(filterItems(ALL, { category: 'furniture', free: true })).toEqual([])
  })

  test('ignores letter case and spaces around the search text', () => {
    expect(filterItems(ALL, { query: '  SOFA ', category: 'all' })).toEqual([SOFA])
  })

  test('applies the category and the search text together', () => {
    expect(filterItems(ALL, { query: 'ket', category: 'free' })).toEqual([KETTLE])
  })

  test('returns an empty list when nothing matches', () => {
    expect(filterItems(ALL, { query: 'piano' })).toEqual([])
  })

  test('does not change the list it was given', () => {
    const copy = [...ALL]
    filterItems(ALL, { category: 'free' })
    expect(ALL).toEqual(copy)
  })
})

describe('sortByDistance', () => {
  test('puts the nearest item first and leaves the input alone', () => {
    const sorted = sortByDistance(ALL)
    expect(sorted.map((item) => item.id)).toEqual(['kettle', 'sofa', 'boxes', 'washer', 'table'])
    expect(ALL[0]).toBe(SOFA)
  })
})

describe('itemSeller', () => {
  test('finds the neighbour by id', () => {
    expect(itemSeller(getItem('two-seater-sofa')).name).toBe('Jonas')
  })

  test('uses the seller stored with the user’s own listing', () => {
    expect(itemSeller({ seller: { name: 'You' } }).name).toBe('You')
  })
})

describe('mock data', () => {
  const tokens = readFileSync('src/index.css', 'utf8')
  const isToken = (name) => tokens.includes(`--${name}:`)
  const categoryIds = CATEGORIES.map((category) => category.id)
  const ids = ITEMS.map((item) => item.id)

  test('ids are unique', () => {
    expect(new Set(ids).size).toBe(ids.length)
  })

  test('every item has a known seller, category and sub-filter', () => {
    for (const item of ITEMS) {
      expect(SELLERS.map((seller) => seller.id)).toContain(item.sellerId)
      expect(categoryIds).toContain(item.category)
      if (item.subcategory) {
        expect(SUBCATEGORIES[item.category].map((sub) => sub.id)).toContain(item.subcategory)
      }
    }
  })

  test('"pairs with" points to an item that exists', () => {
    const broken = ITEMS.filter((item) => item.pairsWith && !ids.includes(item.pairsWith))
    expect(broken).toEqual([])
  })

  test('every tint is a colour token of index.css', () => {
    const tints = [...ITEMS, ...CATEGORIES, ...SELLERS].map((entry) => entry.tint)
    expect(tints.filter((tint) => !isToken(tint))).toEqual([])
  })

  test('uses only the statuses and conditions of the design', () => {
    for (const item of ITEMS) {
      expect(['available', 'reserved', 'gone']).toContain(item.status)
      expect(['Like new', 'Good', 'Well used']).toContain(item.condition)
    }
  })

  test('a price drop is always a lower price', () => {
    const dropped = ITEMS.filter((item) => item.previousPrice !== undefined)
    expect(dropped.every((item) => item.previousPrice > item.price)).toBe(true)
  })

  test('matches the totals in the design: Jonas sells 4 things for €93', () => {
    const jonas = ITEMS.filter((item) => item.sellerId === 'jonas')
    expect(jonas).toHaveLength(4)
    expect(jonas.reduce((sum, item) => sum + item.price, 0)).toBe(93)
  })

  test('every illustration is a file in src/assets/illustrations', () => {
    const names = [...ITEMS, ...CATEGORIES].map((entry) => entry.illustration)
    const missing = names.filter((name) => !existsSync(`src/assets/illustrations/${name}.webp`))
    expect(missing).toEqual([])
  })

  test('every photo path points to a file in public/', () => {
    const paths = ITEMS.flatMap((item) => item.photos ?? []).filter((path) => path.startsWith('/'))
    expect(paths.filter((path) => !existsSync(`public${path}`))).toEqual([])
  })
})
