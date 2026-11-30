import { describe, expect, test } from 'vitest'
import { addReserved, canReserve, statusLabel, withReservations } from './reservations.js'

const ITEMS = [
  { id: 'lamp', status: 'available' },
  { id: 'sofa', status: 'reserved' },
  { id: 'rug', status: 'gone' },
]

describe('withReservations', () => {
  test('marks the reserved items as reserved by the user', () => {
    expect(withReservations(ITEMS, ['lamp'])[0]).toEqual({ id: 'lamp', status: 'reserved', reservedBy: 'me' })
  })

  test('leaves items that are gone or reserved by someone else alone', () => {
    const result = withReservations(ITEMS, ['sofa', 'rug'])
    expect(result[1]).toBe(ITEMS[1])
    expect(result[2]).toBe(ITEMS[2])
  })

  test('does not change the list it was given', () => {
    withReservations(ITEMS, ['lamp'])
    expect(ITEMS[0]).toEqual({ id: 'lamp', status: 'available' })
  })
})

describe('addReserved', () => {
  test('adds each id only once', () => {
    expect(addReserved(['lamp'], ['lamp', 'bed', 'bed'])).toEqual(['lamp', 'bed'])
  })
})

describe('canReserve', () => {
  test('only available items of other people', () => {
    expect(canReserve({ status: 'available' })).toBe(true)
    expect(canReserve({ status: 'available', mine: true })).toBe(false)
    expect(canReserve({ status: 'reserved', reservedBy: 'me' })).toBe(false)
    expect(canReserve({ status: 'gone' })).toBe(false)
  })
})

describe('statusLabel', () => {
  test('names the state, or nothing while available', () => {
    expect(statusLabel({ status: 'available' })).toBeNull()
    expect(statusLabel({ status: 'reserved', reservedBy: 'me' })).toBe('Reserved for you')
    expect(statusLabel({ status: 'reserved' })).toBe('Reserved')
    expect(statusLabel({ status: 'gone' })).toBe('Gone')
  })
})
