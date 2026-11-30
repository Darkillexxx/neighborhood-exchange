import { describe, expect, test } from 'vitest'
import { RECENT_MAX, addRecent, noResultsTexts, searchItems, widerRadius } from './search.js'
import { RADIUS_MAX } from './map.js'

const ITEMS = [
  { id: 'far-lamp', title: 'Desk lamp', distance: 1200 },
  { id: 'near-lamp', title: 'Table Lamp', distance: 500 },
  { id: 'sofa', title: 'Two-seater sofa', distance: 450 },
]

describe('searchItems', () => {
  test('finds by title whatever the case, nearest first', () => {
    expect(searchItems(ITEMS, { query: ' LAMP ' }).map((item) => item.id)).toEqual(['near-lamp', 'far-lamp'])
  })

  test('leaves out what is outside the radius', () => {
    expect(searchItems(ITEMS, { query: 'lamp', radius: 1000 }).map((item) => item.id)).toEqual(['near-lamp'])
  })

  test('an empty text finds nothing', () => {
    expect(searchItems(ITEMS, { query: '  ' })).toEqual([])
  })

  test('does not change the list it was given', () => {
    const before = [...ITEMS]
    searchItems(ITEMS, { query: 'lamp' })
    expect(ITEMS).toEqual(before)
  })
})

describe('addRecent', () => {
  test('puts the newest search first', () => {
    expect(addRecent(['desk', 'kettle'], 'lamp')).toEqual(['lamp', 'desk', 'kettle'])
  })

  test('moves a repeated search to the front instead of adding it twice', () => {
    expect(addRecent(['desk', 'kettle'], ' Kettle ')).toEqual(['Kettle', 'desk'])
  })

  test('keeps the list short and ignores an empty search', () => {
    const full = ['a', 'b', 'c', 'd', 'e', 'f']
    expect(addRecent(full, 'g')).toHaveLength(RECENT_MAX)
    expect(addRecent(full, 'g').at(-1)).toBe('e')
    expect(addRecent(full, '   ')).toBe(full)
  })
})

describe('widerRadius', () => {
  test('goes to the next whole kilometre', () => {
    expect(widerRadius(1000)).toBe(2000)
    expect(widerRadius(500)).toBe(1000)
    expect(widerRadius(2500)).toBe(3000)
  })

  test('stops at the largest radius', () => {
    expect(widerRadius(RADIUS_MAX - 100)).toBe(RADIUS_MAX)
    expect(widerRadius(RADIUS_MAX)).toBeNull()
  })
})

describe('noResultsTexts', () => {
  test('the design frame: Free within 1 km', () => {
    const texts = noResultsTexts({ filter: 'Free', radius: 1000 })
    expect(texts.title).toBe('Nothing free within 1 km.')
    expect(texts.widen).toBe('Widen to 2 km')
    expect(texts.wider).toBe(2000)
    expect(texts.text).toMatch(/^Free things go fast/)
    expect(texts.key).toBe('free')
  })

  test('a search text and another filter', () => {
    expect(noResultsTexts({ query: 'piano', radius: 2000 }).title).toBe('Nothing for “piano” within 2 km.')
    expect(noResultsTexts({ filter: 'Sofas', radius: 500 }).title).toBe('No sofas within 500 m.')
    expect(noResultsTexts({ radius: 500 }).title).toBe('Nothing within 500 m.')
  })

  test('no button at the largest radius', () => {
    const texts = noResultsTexts({ filter: 'Free', radius: RADIUS_MAX })
    expect(texts.widen).toBeNull()
    expect(texts.wider).toBeNull()
  })
})
