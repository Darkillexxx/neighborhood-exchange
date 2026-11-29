import { describe, expect, test } from 'vitest'
import { ITEMS } from './items.js'
import { illustrationUrl } from './pictures.js'
import {
  ROOMS,
  budgetShare,
  exploredLabel,
  getRoom,
  guideNeeds,
  guideTotals,
  nextRoom,
  normalizeGuide,
  roomPosition,
  roomSummary,
} from './rooms.js'
import { buildPack } from './starterPack.js'

// What is ticked on the design's summary frame: 9 items, about €308
const DESIGN = {
  picked: [
    'living-sofa',
    'living-floor-lamp',
    'bedroom-bed',
    'bedroom-mattress',
    'bedroom-wardrobe',
    'kitchen-cookware',
    'kitchen-kettle',
    'dining-table',
    'dining-chairs',
  ],
  visited: ['living', 'bedroom', 'kitchen', 'dining', 'bathroom'],
}

describe('ROOMS', () => {
  test('six rooms with the things of the design', () => {
    expect(ROOMS.map((r) => [r.label, r.items.length])).toEqual([
      ['Living room', 5],
      ['Bedroom', 5],
      ['Kitchen', 5],
      ['Bathroom', 5],
      ['Dining', 5],
      ['Balcony', 4],
    ])
  })

  test('every thing has its own id and a hotspot inside the picture', () => {
    const items = ROOMS.flatMap((r) => r.items)
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length)
    for (const { hotspot } of items) {
      expect(hotspot.x).toBeGreaterThan(0)
      expect(hotspot.x).toBeLessThan(100)
      expect(hotspot.y).toBeGreaterThan(0)
      expect(hotspot.y).toBeLessThan(100)
    }
  })

  test('every room has its illustration', () => {
    expect(ROOMS.every((r) => illustrationUrl(r.illustration))).toBe(true)
  })
})

describe('the tour', () => {
  test('goes from room to room and ends after the balcony', () => {
    expect(roomPosition('living')).toBe('1 / 6')
    expect(nextRoom('living').id).toBe('bedroom')
    expect(nextRoom('balcony')).toBeNull()
  })

  test('counts the rooms that were opened', () => {
    expect(exploredLabel([])).toBe('0 of 6 explored')
    expect(exploredLabel(['living', 'kitchen', 'nowhere'])).toBe('2 of 6 explored')
    expect(exploredLabel(ROOMS.map((r) => r.id))).toBe('Tour done')
  })
})

describe('the summary', () => {
  test('rows say what was picked and what it costs', () => {
    expect(roomSummary(getRoom('living'), DESIGN)).toEqual({ count: 2, subtotal: 85, text: 'Sofa, floor lamp' })
    expect(roomSummary(getRoom('bedroom'), DESIGN)).toEqual({ count: 3, subtotal: 145, text: 'Bed, mattress, wardrobe' })
  })

  test('an opened room with nothing picked differs from a skipped one', () => {
    expect(roomSummary(getRoom('bathroom'), DESIGN).text).toBe('Nothing picked yet')
    expect(roomSummary(getRoom('balcony'), DESIGN).text).toBe('Skipped')
  })

  test('the totals and the budget bar of the design', () => {
    expect(guideTotals(DESIGN)).toEqual({ count: 9, total: 308 })
    expect(budgetShare(308, 350)).toBeCloseTo(0.88)
    expect(budgetShare(700, 350)).toBe(1)
    expect(budgetShare(10, 0)).toBe(0)
  })

  test('the picks feed the Starter Pack matcher', () => {
    const lines = buildPack(ITEMS, guideNeeds(DESIGN), { budget: 350, radius: 2000 })
    expect(lines).toHaveLength(9)
    expect(lines.map((line) => line.item?.id ?? line.reason)).toEqual([
      'two-seater-sofa',
      'floor-lamp',
      'bed',
      'none', // mattress
      'none', // wardrobe
      'cookware',
      'kettle',
      'none', // dining table: the coffee table is not one
      'none', // two chairs
    ])
  })
})

describe('normalizeGuide', () => {
  test('drops what is broken or no longer exists', () => {
    expect(normalizeGuide(null)).toEqual({ picked: [], visited: [] })
    expect(normalizeGuide({ picked: ['living-sofa', 'garage-car'], visited: 'all' })).toEqual({ picked: ['living-sofa'], visited: [] })
  })
})
