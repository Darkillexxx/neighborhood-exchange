import { describe, expect, test } from 'vitest'
import { saleTexts, sellerMeta, sellerPlace, takeAll, takeAllLabel } from './sale.js'

const JONAS = { name: 'Jonas', street: 'Sonnenallee', moveOut: '2026-11-20', handovers: 12 }
const THEO = { name: 'Theo', street: 'Pannierstraße', moveOut: null, handovers: 1 }

describe('takeAll', () => {
  test('counts and adds up only what can still be reserved', () => {
    const items = [
      { id: 'sofa', price: 60, status: 'reserved', reservedBy: 'me' },
      { id: 'lamp', price: 8, status: 'available' },
      { id: 'boxes', price: 0, status: 'available' },
      { id: 'rug', price: 20, status: 'gone' },
    ]
    expect(takeAll(items)).toEqual({ ids: ['lamp', 'boxes'], count: 2, total: 8 })
  })

  test('the button label follows the numbers', () => {
    expect(takeAllLabel({ count: 4, total: 93 })).toBe('Take all 4 · €93')
    expect(takeAllLabel({ count: 1, total: 0 })).toBe('Take all 1 · Free')
    expect(takeAllLabel({ count: 0, total: 0 })).toBe('Nothing left to take')
  })
})

describe('saleTexts', () => {
  test('a neighbour who is moving out', () => {
    expect(saleTexts(JONAS)).toEqual({
      caption: 'Moving-out sale',
      title: 'Jonas moves out on 20 Nov.',
      text: 'Everything must go by Friday.',
    })
  })

  test('a neighbour who stays', () => {
    expect(saleTexts(THEO).title).toBe('Theo sells from Pannierstraße.')
  })
})

describe('sellerMeta', () => {
  test('move-out day or street, then the handovers', () => {
    expect(sellerMeta(JONAS)).toBe('Moving out 20 Nov · 12 handovers')
    expect(sellerMeta(THEO)).toBe('Pannierstraße · 1 handover')
    expect(sellerPlace(JONAS)).toBe('Sonnenallee · 12 handovers')
  })

  test('the user as the seller of their own listing', () => {
    expect(sellerMeta({ name: 'You', since: 2026 })).toBe('Neighbour since 2026')
  })
})
