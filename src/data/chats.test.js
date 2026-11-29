import { describe, expect, test } from 'vitest'
import {
  chatPerson,
  chatPreview,
  chatSubject,
  chatTime,
  groupChats,
  latestProposal,
  markRead,
  pickupsLabel,
  pickupsThisWeek,
  proposalLabel,
  recentBuyer,
  seedChats,
  sortChats,
} from './chats.js'
import { ITEMS } from './items.js'

// Thursday 12 November 2026, noon: the coming Saturday is the design's 14 Nov
const NOW = new Date(2026, 10, 12, 12, 0)
const minutesAgo = (minutes) => new Date(NOW.getTime() - minutes * 60000).toISOString()

describe('seedChats', () => {
  const chats = seedChats(NOW)

  test('Jonas, Lena and Amira are buying chats, Ana is a selling chat', () => {
    expect(groupChats(chats).map((group) => [group.id, group.chats.map((chat) => chat.id)])).toEqual([
      ['buying', ['jonas', 'lena', 'amira']],
      ['selling', ['ana']],
    ])
  })

  test('pickups are proposed for the coming Saturday', () => {
    const proposal = latestProposal(chats.find((chat) => chat.id === 'jonas'))
    expect(proposal.day).toBe('2026-11-14')
    expect(proposalLabel(proposal)).toBe('Saturday, 14 Nov · 11:30')
    expect(pickupsThisWeek(chats, NOW)).toBe(3) // Ana picks up from the user: not counted
  })

  test('every chat item exists in the listings', () => {
    const ids = chats.flatMap((chat) => chat.itemIds)
    expect(ids.every((id) => ITEMS.some((item) => item.id === id))).toBe(true)
  })

  test('names, subjects and previews come from the data', () => {
    const jonas = chats.find((chat) => chat.id === 'jonas')
    const amira = chats.find((chat) => chat.id === 'amira')
    expect(chatPerson(jonas, ITEMS)).toEqual({ name: 'Jonas', tint: 'lilac', about: 'Moving out 20 Nov · 450 m' })
    expect(chatSubject(jonas, ITEMS)).toBe('Sofa')
    expect(chatSubject({ ...amira, subject: undefined }, ITEMS)).toBe('Cookware, 5 pieces')
    expect(chatPreview(jonas)).toBe('Saturday 11:30 works. Bring a friend.')
    expect(chatPreview({ messages: [] })).toBe('No messages yet')
  })

  test('the buyer who wrote last is offered in "Who picked it up?"', () => {
    expect(recentBuyer(chats)).toEqual({ name: 'Ana', tint: 'pink', day: '2026-11-12' })
    expect(recentBuyer(chats.filter((chat) => chat.role === 'buying'))).toBeNull()
  })
})

describe('sortChats', () => {
  test('newest message first, without changing the list it was given', () => {
    const chats = [
      { id: 'old', messages: [{ at: minutesAgo(500) }] },
      { id: 'empty', messages: [] },
      { id: 'new', messages: [{ at: minutesAgo(5) }] },
    ]
    expect(sortChats(chats).map((chat) => chat.id)).toEqual(['new', 'old', 'empty'])
    expect(chats[0].id).toBe('old')
  })
})

describe('chatTime', () => {
  test('minutes within the hour, the clock time earlier today', () => {
    expect(chatTime(minutesAgo(0), NOW)).toBe('1 min')
    expect(chatTime(minutesAgo(2), NOW)).toBe('2 min')
    expect(chatTime(new Date(2026, 10, 12, 9, 12).toISOString(), NOW)).toBe('09:12')
  })

  test('then "Yesterday", the weekday and the date', () => {
    expect(chatTime(new Date(2026, 10, 11, 20, 0).toISOString(), NOW)).toBe('Yesterday')
    expect(chatTime(new Date(2026, 10, 9, 8, 0).toISOString(), NOW)).toBe('Mon')
    expect(chatTime(new Date(2026, 10, 1, 8, 0).toISOString(), NOW)).toBe('1 Nov')
  })
})

describe('markRead', () => {
  const chats = [
    { id: 'a', unread: true },
    { id: 'b', unread: false },
  ]

  test('clears the unread flag of one chat', () => {
    expect(markRead(chats, 'a')).toEqual([
      { id: 'a', unread: false },
      { id: 'b', unread: false },
    ])
    expect(chats[0].unread).toBe(true)
  })

  test('returns the same list when there is nothing to clear', () => {
    expect(markRead(chats, 'b')).toBe(chats)
  })
})

describe('pickups this week', () => {
  test('counts only pickups from today to six days ahead', () => {
    const chat = (day) => ({ role: 'buying', messages: [{ kind: 'proposal', day }] })
    expect(pickupsThisWeek([chat('2026-11-12'), chat('2026-11-18'), chat('2026-11-19'), chat('2026-11-11')], NOW)).toBe(2)
  })

  test('the header text', () => {
    expect(pickupsLabel(3)).toBe('3 pickups this week')
    expect(pickupsLabel(1)).toBe('1 pickup this week')
    expect(pickupsLabel(0)).toBe('')
  })
})
