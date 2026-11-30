import { describe, expect, test } from 'vitest'
import {
  acceptProposal,
  addMessage,
  chatBanner,
  ensureChat,
  messagesByDay,
  pickDays,
  proposalView,
  proposeTime,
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
      ['selling', ['selling-ana']],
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

describe('a conversation', () => {
  const chats = seedChats(NOW)
  const jonas = () => chats.find((chat) => chat.id === 'jonas')
  const LATER = new Date(2026, 10, 12, 12, 30)

  test('messages are grouped by day with a readable label', () => {
    const groups = messagesByDay(chats.find((chat) => chat.id === 'lena').messages, NOW)
    expect(groups.map((group) => [group.label, group.messages.length])).toEqual([['Yesterday', 5]])
    expect(messagesByDay(jonas().messages, NOW)[0].label).toBe('Today')
    expect(messagesByDay([{ at: new Date(2026, 10, 2, 9, 0).toISOString() }], NOW)[0].label).toBe('2 Nov')
  })

  test('sending appends the trimmed message; an empty one changes nothing', () => {
    const next = addMessage(chats, 'jonas', '  See you Saturday! ', LATER)
    const sent = next.find((chat) => chat.id === 'jonas').messages.at(-1)
    expect(sent).toMatchObject({ kind: 'text', from: 'me', text: 'See you Saturday!' })
    expect(jonas().messages).toHaveLength(5)
    expect(addMessage(chats, 'jonas', '   ', LATER)).toBe(chats)
  })

  test('a proposal from the other person can be accepted', () => {
    const proposal = latestProposal(jonas())
    expect(proposalView(jonas(), proposal, 'Jonas')).toEqual({ caption: 'Pickup proposal', state: 'open' })
    const next = acceptProposal(chats, 'jonas', proposal.id)
    const accepted = next.find((chat) => chat.id === 'jonas')
    expect(proposalView(accepted, latestProposal(accepted), 'Jonas').state).toBe('accepted')
    expect(proposal.accepted).toBe(false)
  })

  test('"Send new time" adds the user’s proposal and replaces the old one', () => {
    const old = latestProposal(jonas())
    const next = proposeTime(chats, 'jonas', { day: '2026-11-14', time: '13:00' }, LATER).find((chat) => chat.id === 'jonas')
    const mine = latestProposal(next)
    expect(mine).toMatchObject({ from: 'me', day: '2026-11-14', time: '13:00', place: 'Sonnenallee 112, 2nd floor', accepted: false })
    expect(proposalView(next, mine, 'Jonas')).toEqual({ caption: 'You proposed', state: 'waiting' })
    expect(proposalView(next, old, 'Jonas').state).toBe('replaced')
  })

  test('the buyer’s proposal in a selling chat is named after them', () => {
    const ana = chats.find((chat) => chat.id === 'selling-ana')
    expect(proposalView(ana, latestProposal(ana), 'Ana').caption).toBe('Ana proposes')
  })

  test('the day chips surround the proposed day and never start in the past', () => {
    expect(pickDays('2026-11-14', NOW).map((day) => day.label)).toEqual(['Fri 13', 'Sat 14', 'Sun 15'])
    expect(pickDays('2026-11-12', NOW).map((day) => day.id)).toEqual(['2026-11-12', '2026-11-13', '2026-11-14'])
    expect(pickDays('2026-11-01', NOW)[0].id).toBe('2026-11-12')
  })

  test('the banner sums up the items and says whether they are reserved', () => {
    expect(chatBanner(jonas(), ITEMS)).toMatchObject({ title: 'Two-seater sofa', price: 60, status: 'Reserved for you', to: '/item/two-seater-sofa' })
    const lena = chatBanner(chats.find((chat) => chat.id === 'lena'), ITEMS)
    expect(lena).toMatchObject({ title: 'Bed, desk and chair', price: 90, status: 'Not reserved yet' })
    const half = chatBanner({ itemIds: ['two-seater-sofa', 'table-lamp'] }, ITEMS)
    expect(half).toMatchObject({ title: 'Two-seater sofa and Table lamp', price: 68, status: '1 of 2 reserved for you' })
    const ana = chatBanner(chats.find((chat) => chat.id === 'selling-ana'), ITEMS)
    expect(ana).toMatchObject({ title: 'Table lamp', price: 8, status: 'Your listing · 3 saves', to: null })
  })
})

describe('ensureChat', () => {
  const chats = seedChats(NOW)

  test('starts an empty chat with a seller the user has not written to', () => {
    const next = ensureChat(chats, 'theo', ['desk-lamp'])
    expect(next[0]).toEqual({ id: 'theo', role: 'buying', sellerId: 'theo', itemIds: ['desk-lamp'], unread: false, messages: [] })
    expect(next).toHaveLength(chats.length + 1)
  })

  test('adds a new item to the existing chat with that seller', () => {
    const jonas = ensureChat(chats, 'jonas', ['two-seater-sofa', 'table-lamp']).find((chat) => chat.id === 'jonas')
    expect(jonas.itemIds).toEqual(['two-seater-sofa', 'table-lamp'])
    expect(chatSubject(jonas, ITEMS)).toBe('Two-seater sofa, Table lamp')
    expect(jonas.messages).toHaveLength(5)
  })

  test('changes nothing when the chat already covers the items', () => {
    expect(ensureChat(chats, 'jonas', ['two-seater-sofa'])).toBe(chats)
  })

  test('Ana as a seller gets her own chat next to the one where she buys', () => {
    const next = ensureChat(chats, 'ana', ['bookshelf'])
    expect(next.filter((chat) => chat.id === 'ana')).toHaveLength(1)
    expect(new Set(next.map((chat) => chat.id)).size).toBe(next.length)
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
