import { describe, expect, test } from 'vitest'
import { getNotifications, groupNotifications, notificationTarget, relativeTime, withRead } from './notifications.js'

// Sunday 29 Nov 2026, 15:00
const now = new Date(2026, 10, 29, 15, 0)
const ago = (minutes) => new Date(now.getTime() - minutes * 60000)

describe('relativeTime', () => {
  test('minutes and hours on the same day', () => {
    expect(relativeTime(ago(0), now)).toBe('1 min')
    expect(relativeTime(ago(2), now)).toBe('2 min')
    expect(relativeTime(ago(61), now)).toBe('1 h')
  })

  test('yesterday by calendar day, not by 24 hours', () => {
    expect(relativeTime(new Date(2026, 10, 28, 23, 50), now)).toBe('Yesterday')
  })

  test('a weekday within the week, a date after that', () => {
    expect(relativeTime(new Date(2026, 10, 23, 9, 0), now)).toBe('Mon')
    expect(relativeTime(new Date(2026, 10, 14, 9, 0), now)).toBe('14 Nov')
  })
})

describe('groupNotifications', () => {
  test('splits into Today and Earlier and drops empty groups', () => {
    const groups = groupNotifications([{ id: 'a', at: ago(5) }, { id: 'b', at: ago(60 * 24 * 2) }], now)
    expect(groups.map((g) => [g.label, g.items.map((n) => n.id)])).toEqual([
      ['Today', ['a']],
      ['Earlier', ['b']],
    ])
    expect(groupNotifications([{ id: 'a', at: ago(5) }], now)).toHaveLength(1)
  })
})

test('getNotifications sorts newest first', () => {
  const list = getNotifications(now)
  expect(list[0].at >= list[1].at).toBe(true)
})

test('notificationTarget sends the pack row to the matching until a pack exists', () => {
  const pack = { type: 'pack', to: '/starter-pack/pack' }
  expect(notificationTarget(pack, false)).toBe('/starter-pack/finding')
  expect(notificationTarget(pack, true)).toBe('/starter-pack/pack')
  expect(notificationTarget({ type: 'message', to: '/chats/lena' }, false)).toBe('/chats/lena')
})

test('withRead adds an id once', () => {
  expect(withRead(['a'], 'b')).toEqual(['a', 'b'])
  expect(withRead(['a'], 'a')).toEqual(['a'])
})
