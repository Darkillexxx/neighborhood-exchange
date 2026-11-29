import { describe, expect, test } from 'vitest'
import { PICKUPS, getHandovers, groupByDay, handoverTexts, numberWord, pickupStats } from './handovers.js'
import { getItem } from './items.js'

describe('pickupStats', () => {
  const stats = pickupStats(getHandovers())

  test('matches the design: 6 things for €170 from 3 neighbours', () => {
    expect(stats.items).toBe(6)
    expect(stats.spent).toBe(170)
    expect(stats.neighbours).toBe(3)
  })

  test('saved vs new is the new price minus what was paid', () => {
    expect(stats.savedVsNew).toBe(410)
    expect(stats.weightKg).toBe(210)
  })

  test('sold listings do not count as picked up', () => {
    const sold = { ...getItem('mirror'), id: 'my-mirror', status: 'gone', handedOverAt: '2026-11-20T09:00' }
    expect(pickupStats(getHandovers([sold])).items).toBe(6)
  })
})

describe('getHandovers', () => {
  test('adds handed-over listings, newest first', () => {
    const sold = { ...getItem('mirror'), id: 'my-mirror', status: 'gone', handedOverAt: '2026-11-20T09:00', handedOverTo: { name: 'Ana', kind: 'chat' } }
    const list = getHandovers([sold, { ...sold, id: 'live', status: 'available' }])
    expect(list).toHaveLength(PICKUPS.length + 1)
    expect(list[0]).toMatchObject({ kind: 'sold', name: 'Ana', total: 10, rateable: true })
  })
})

describe('groupByDay', () => {
  test('puts the three pickups of one Saturday together', () => {
    const groups = groupByDay(getHandovers())
    expect(groups).toHaveLength(1)
    expect(groups[0].label).toBe('Saturday, 14 Nov')
    expect(groups[0].items.map((h) => h.name)).toEqual(['Amira', 'Jonas', 'Lena'])
  })
})

describe('handoverTexts', () => {
  test('builds the sentences from the totals', () => {
    const texts = handoverTexts(pickupStats(getHandovers()))
    expect(texts.subline).toBe('Six things found a new home.')
    expect(texts.story).toEqual(['6 things.', '3 neighbours.', 'One Saturday.'])
    expect(texts.kept).toBe('of furniture, from three neighbours within 900 m.')
  })
})

test('numberWord spells out small numbers only', () => {
  expect(numberWord(3)).toBe('Three')
  expect(numberWord(40)).toBe('40')
})
