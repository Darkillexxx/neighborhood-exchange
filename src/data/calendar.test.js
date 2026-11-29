import { describe, expect, test } from 'vitest'
import { addDays, longDay, monthWeeks, moveOutCounts, movingOutWeekBefore, shortDay } from './calendar.js'

describe('monthWeeks', () => {
  test('November 2026 starts on a Sunday, so the first week has six blanks', () => {
    const weeks = monthWeeks(2026, 10)
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-11-01'])
    expect(weeks.flat().filter(Boolean)).toHaveLength(30)
    expect(weeks.every((week) => week.length === 7)).toBe(true)
  })
})

describe('move-out days', () => {
  test('counts neighbours per day', () => {
    expect(moveOutCounts()).toEqual({ '2026-11-20': 2, '2026-11-22': 1 })
  })

  test('counts the week before a day, not the day itself', () => {
    expect(movingOutWeekBefore('2026-11-23')).toBe(3)
    expect(movingOutWeekBefore('2026-11-22')).toBe(2)
    expect(movingOutWeekBefore('2026-11-14')).toBe(0)
  })
})

test('date helpers', () => {
  expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
  expect(shortDay('2026-11-14')).toBe('14 Nov')
  expect(longDay('2026-11-20')).toBe('Friday, 20 November')
})
