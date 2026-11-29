import { describe, expect, test } from 'vitest'
import { normalizeStoredItem } from './postedItems.js'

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
