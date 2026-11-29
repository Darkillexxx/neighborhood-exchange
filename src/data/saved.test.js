import { describe, expect, test } from 'vitest'
import { DEFAULT_SAVED, savedBadge } from './saved.js'
import { getItem } from './items.js'

describe('savedBadge', () => {
  test('a gone item says "Gone", even after a price drop', () => {
    expect(savedBadge({ status: 'gone', price: 5, previousPrice: 9 })).toEqual({ kind: 'gone', label: 'Gone' })
  })

  test('tells whether the user or someone else reserved it', () => {
    expect(savedBadge({ status: 'reserved', reservedBy: 'me', price: 20 }).label).toBe('Reserved by you')
    expect(savedBadge({ status: 'reserved', price: 20 }).label).toBe('Reserved')
  })

  test('shows a price drop as old → new', () => {
    expect(savedBadge({ status: 'available', price: 12, previousPrice: 15 })).toEqual({ kind: 'drop', label: '€15 → €12' })
  })

  test('has no badge for an ordinary item or a price that went up', () => {
    expect(savedBadge({ status: 'available', price: 12 })).toBeNull()
    expect(savedBadge({ status: 'available', price: 12, previousPrice: 10 })).toBeNull()
  })
})

test('every default saved item exists', () => {
  expect(DEFAULT_SAVED.every((id) => getItem(id))).toBe(true)
})
