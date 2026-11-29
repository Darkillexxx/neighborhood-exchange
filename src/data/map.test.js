import { describe, expect, test } from 'vitest'
import {
  RADIUS_MAX,
  RADIUS_MIN,
  clampRadius,
  estimateListings,
  formatRadius,
  isWithinRadius,
  itemOffset,
  pinLabel,
} from './map.js'

describe('clampRadius', () => {
  test('rounds to the nearest 100 m', () => {
    expect(clampRadius(1840)).toBe(1800)
    expect(clampRadius(1850)).toBe(1900)
  })

  test('stays inside the slider range', () => {
    expect(clampRadius(0)).toBe(RADIUS_MIN)
    expect(clampRadius(9000)).toBe(RADIUS_MAX)
  })
})

describe('formatRadius', () => {
  test('shows meters below one kilometer', () => {
    expect(formatRadius(800)).toBe('800 m')
  })

  test('shows kilometers from one kilometer on, without a trailing ".0"', () => {
    expect(formatRadius(1000)).toBe('1 km')
    expect(formatRadius(1200)).toBe('1.2 km')
    expect(formatRadius(2000)).toBe('2 km')
  })
})

describe('isWithinRadius', () => {
  const sofa = { distance: 400 }

  test('includes an item exactly on the edge', () => {
    expect(isWithinRadius(sofa, 400)).toBe(true)
  })

  test('leaves out an item further away', () => {
    expect(isWithinRadius(sofa, 300)).toBe(false)
  })
})

describe('itemOffset', () => {
  test('north is straight up', () => {
    expect(itemOffset({ distance: 500, bearing: 0 })).toEqual({ x: 0, y: -500 })
  })

  test('east is to the right', () => {
    expect(itemOffset({ distance: 500, bearing: 90 })).toEqual({ x: 500, y: 0 })
  })

  test('south-west is down and to the left', () => {
    const { x, y } = itemOffset({ distance: 1000, bearing: 225 })
    expect(x).toBe(-707)
    expect(y).toBe(707)
  })

  test('an item without a bearing is treated as straight north', () => {
    expect(itemOffset({ distance: 200 })).toEqual({ x: 0, y: -200 })
  })
})

describe('pinLabel', () => {
  test('free items read FREE, like in the design', () => {
    expect(pinLabel({ price: 0 })).toBe('FREE')
  })

  test('other items show the price in euros', () => {
    expect(pinLabel({ price: 45 })).toBe('€45')
  })
})

describe('estimateListings', () => {
  test('matches the design: 640 listings within 2 km', () => {
    expect(estimateListings(2000)).toBe(640)
  })

  test('grows with the area and rounds to tens', () => {
    expect(estimateListings(500)).toBe(40)
    expect(estimateListings(5000)).toBe(4000)
  })
})
