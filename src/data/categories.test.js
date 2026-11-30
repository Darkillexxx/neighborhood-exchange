import { describe, expect, test } from 'vitest'
import { CATEGORIES, HOME_CATEGORY_IDS, categoryFilters, getCategory, totalNearYou } from './categories.js'

describe('categoryFilters', () => {
  test('Furniture has its sub-filters between All and Free, as in the design', () => {
    expect(categoryFilters('furniture').map((option) => option.label)).toEqual(['All', 'Sofas', 'Beds', 'Tables', 'Free'])
  })

  test('a category without sub-filters still offers All and Free', () => {
    expect(categoryFilters('kitchen').map((option) => option.id)).toEqual(['all', 'free'])
  })

  test('the Free category has no chips: everything in it is free', () => {
    expect(categoryFilters('free')).toEqual([])
  })
})

describe('totalNearYou', () => {
  test('adds up the counts of all categories', () => {
    expect(totalNearYou()).toBe(1077)
    expect(totalNearYou([{ nearYou: 2 }, { nearYou: 3 }])).toBe(5)
  })
})

describe('HOME_CATEGORY_IDS', () => {
  test('every category on Home exists', () => {
    expect(HOME_CATEGORY_IDS.map((id) => getCategory(id)?.id)).toEqual(HOME_CATEGORY_IDS)
    expect(CATEGORIES).toHaveLength(12)
  })
})
