import { describe, expect, test } from 'vitest'
import { formatCondition, formatDistance, formatPrice, formatTitle, formatWalk } from './format.js'

describe('formatTitle', () => {
  test('ends the title with one period', () => {
    expect(formatTitle('Two-seater sofa')).toBe('Two-seater sofa.')
    expect(formatTitle('Still there? ')).toBe('Still there?')
  })
})

describe('formatPrice', () => {
  test('shows "Free" for a price of zero', () => {
    expect(formatPrice(0)).toBe('Free')
  })

  test('shows the price in euros', () => {
    expect(formatPrice(60)).toBe('€60')
  })
})

describe('formatDistance', () => {
  test('shows metres below one kilometre, rounded to 10 m', () => {
    expect(formatDistance(450)).toBe('450 m')
    expect(formatDistance(704)).toBe('700 m')
  })

  test('shows kilometres with one decimal from one kilometre on', () => {
    expect(formatDistance(1000)).toBe('1.0 km')
    expect(formatDistance(1100)).toBe('1.1 km')
  })
})

describe('formatWalk', () => {
  test('matches the design: 450 m is a 6 minute walk, 2 km about 25', () => {
    expect(formatWalk(450)).toBe('6 min walk')
    expect(formatWalk(2000)).toBe('25 min walk')
  })

  test('never says zero minutes', () => {
    expect(formatWalk(20)).toBe('1 min walk')
  })
})

describe('formatCondition', () => {
  test('adds "condition" only where the label needs it', () => {
    expect(formatCondition('Good')).toBe('Good condition')
    expect(formatCondition('Like new')).toBe('Like new')
    expect(formatCondition('Well used')).toBe('Well used')
  })
})
