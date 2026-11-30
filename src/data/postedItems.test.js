import { describe, expect, test } from 'vitest'
import { countByTab, listingStats, markHandedOver, normalizeStoredItem } from './postedItems.js'

// A listing exactly as the previous version stored it in localStorage
const OLD = {
  id: 'my-lamp-1',
  mine: true,
  title: 'Lamp',
  price: 8,
  distanceKm: 0,
  tint: '#dfe7dc',
  icon: 'Sofa',
  image: 'data:image/jpeg;base64,AAA',
  condition: 'Good condition',
  seller: { name: 'You', since: 2026 },
}

describe('normalizeStoredItem', () => {
  test('turns a listing of the previous version into today’s shape', () => {
    expect(normalizeStoredItem(OLD)).toMatchObject({
      distance: 0,
      tint: 'green',
      photos: ['data:image/jpeg;base64,AAA'],
      status: 'available',
      tags: [],
      condition: 'Good',
    })
  })

  test('keeps a listing that already has today’s shape as it is', () => {
    const current = { ...OLD, distance: 0, tint: 'yellow', photos: [], status: 'gone', tags: ['Pickup only'], condition: 'Like new' }
    expect(normalizeStoredItem(current)).toEqual(current)
  })

  test('does not change the stored object', () => {
    const copy = { ...OLD }
    normalizeStoredItem(OLD)
    expect(OLD).toEqual(copy)
  })
})

describe('my listings', () => {
  const live = { id: 'my-lamp', status: 'available', price: 8 }

  test('counts listings per tab', () => {
    expect(countByTab([live, { ...live, status: 'gone' }])).toEqual({ live: 1, reserved: 0, 'handed-over': 1 })
  })

  test('marking as handed over moves it to the Handed over tab and keeps who took it', () => {
    const done = markHandedOver(live, { kind: 'outside', name: 'Not through kiez' }, new Date('2026-11-20T09:30:00Z'))
    expect(done).toMatchObject({ status: 'gone', handedOverAt: '2026-11-20T09:30', handedOverTo: { kind: 'outside' } })
    expect(live.status).toBe('available')
  })

  test('mock stats stay the same for the same listing', () => {
    expect(listingStats(live)).toEqual(listingStats({ ...live }))
  })
})
