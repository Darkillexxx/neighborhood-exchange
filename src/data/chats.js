// Chats with neighbours. Until there is a backend the conversations are the
// design's seed data; what the user does with them (messages, pickup times,
// what is read) is stored in this browser.
//
// A chat: { id, role: 'buying' | 'selling', sellerId?, person?, itemIds, item?,
//           subject?, title?, statusText?, unread, messages }
// A message: { id, kind: 'text', from: 'me' | 'them', text, at }
//         or { id, kind: 'proposal', from, day, time, place, accepted, at }
// `at` is an ISO time, `day` an ISO day ("2026-11-14"), `time` "11:30".

import { addDays, isoDay, parseDay, shortDay } from './calendar.js'
import { formatDistance } from './format.js'
import { getSeller } from './sellers.js'
import { readJson, writeJson } from './storage.js'

const KEY = 'nx-chats'

// Times are minutes before now and pickups are on the coming Saturday (or
// `dayOffset` days from today), so the seed reads fresh on a first visit.
// Buying chats take the person from sellers.js. The selling chat carries its
// own person and item: a new install has no listing of the user to point at.
const SEED = [
  {
    id: 'jonas',
    role: 'buying',
    sellerId: 'jonas',
    subject: 'Sofa',
    itemIds: ['two-seater-sofa'],
    unread: true,
    messages: [
      { from: 'me', text: 'Hi! Is the sofa still free for Saturday?', minutesAgo: 130 },
      { from: 'them', text: 'Yes, it’s yours. It fits through a normal door.', minutesAgo: 124 },
      { from: 'me', text: 'Great, I’m moving in two streets away.', minutesAgo: 120 },
      { kind: 'proposal', from: 'them', time: '11:30', place: 'Sonnenallee 112, 2nd floor', minutesAgo: 100 },
      { from: 'them', text: 'Saturday 11:30 works. Bring a friend.', minutesAgo: 95 },
    ],
  },
  {
    id: 'lena',
    role: 'buying',
    sellerId: 'lena',
    subject: 'Bed, desk',
    title: 'Bed, desk and chair',
    itemIds: ['bed', 'desk-and-chair'],
    unread: false,
    messages: [
      { from: 'me', text: 'Hi Lena! Can I come at 10 on Saturday?', minutesAgo: 60 * 27 },
      { from: 'them', text: 'Sure. I’ll take the bed apart on Friday.', minutesAgo: 60 * 27 - 6 },
      { from: 'me', text: 'Perfect, I’ll bring a friend to carry.', minutesAgo: 60 * 27 - 10 },
      { kind: 'proposal', from: 'them', time: '10:00', place: 'Weserstraße 31, 4th floor', minutesAgo: 60 * 26 },
      { from: 'them', text: 'Bed is taken apart, ready from 10.', minutesAgo: 60 * 25 },
    ],
  },
  {
    id: 'amira',
    role: 'buying',
    sellerId: 'amira',
    subject: 'Cookware',
    itemIds: ['cookware'],
    unread: false,
    messages: [
      { from: 'me', text: 'Hi Amira, is the cookware still there?', minutesAgo: 60 * 24 * 3 + 30 },
      { from: 'them', text: 'Yes! All five pieces, I don’t need them.', minutesAgo: 60 * 24 * 3 + 25 },
      { from: 'me', text: 'Amazing, thank you.', minutesAgo: 60 * 24 * 3 + 20 },
      { kind: 'proposal', from: 'them', time: '14:00', place: 'Karl-Marx-Str. 88, ground floor', minutesAgo: 60 * 24 * 3 + 10 },
      { from: 'them', text: 'It is in a box in the hallway.', minutesAgo: 60 * 24 * 3 },
    ],
  },
  {
    id: 'ana',
    role: 'selling',
    person: { name: 'Ana', tint: 'pink', about: 'New in Neukölln · 600 m' },
    subject: 'Table lamp',
    itemIds: [],
    item: { title: 'Table lamp', price: 8, illustration: 'home-lamp', tint: 'lilac' },
    statusText: 'Your listing · 3 saves',
    unread: true,
    messages: [
      { from: 'them', text: 'Is the lamp still available?', minutesAgo: 14 },
      { from: 'me', text: 'Hi Ana! Yes, the lamp is still here.', minutesAgo: 11 },
      { from: 'them', text: 'Great! Could I pick it up tomorrow?', minutesAgo: 9 },
      { from: 'me', text: 'Sure, any time after 18:00.', minutesAgo: 7 },
      { kind: 'proposal', from: 'them', time: '18:30', place: 'At your door, Weserstraße', dayOffset: 1, minutesAgo: 4 },
      { from: 'them', text: 'Perfect, see you then!', minutesAgo: 2 },
    ],
  },
]

/** The Saturday after `now`; on a Saturday that is the next one. */
function comingSaturday(now) {
  return addDays(isoDay(now), (6 - now.getDay() + 7) % 7 || 7)
}

/** The seed conversations with real times, as a first visit sees them. */
export function seedChats(now = new Date()) {
  return SEED.map((chat) => ({
    ...chat,
    messages: chat.messages.map(({ minutesAgo, dayOffset, kind = 'text', ...message }, index) => ({
      id: `${chat.id}-${index}`,
      kind,
      ...message,
      ...(kind === 'proposal' && {
        day: dayOffset === undefined ? comingSaturday(now) : addDays(isoDay(now), dayOffset),
        accepted: false,
      }),
      at: new Date(now.getTime() - minutesAgo * 60000).toISOString(),
    })),
  }))
}

function isChat(value) {
  return Boolean(value) && typeof value.id === 'string' && Array.isArray(value.messages) && Array.isArray(value.itemIds)
}

/** The stored chats; the seed until the user has changed something. */
export function loadChats(now = new Date()) {
  const stored = readJson(KEY, null)
  return Array.isArray(stored) && stored.every(isChat) ? stored : seedChats(now)
}

export function saveChats(chats) {
  return writeJson(KEY, chats)
}

export function lastMessage(chat) {
  return chat.messages.at(-1)
}

/** The chat's newest pickup proposal, or undefined. */
export function latestProposal(chat) {
  return chat.messages.findLast((message) => message.kind === 'proposal')
}

/** "Saturday, 14 Nov · 11:30" */
export function proposalLabel(proposal) {
  const weekday = parseDay(proposal.day).toLocaleDateString('en-GB', { weekday: 'long' })
  return `${weekday}, ${shortDay(proposal.day)} · ${proposal.time}`
}

/** The line under a chat's name in the list: its newest message. */
export function chatPreview(chat) {
  const last = lastMessage(chat)
  if (!last) return 'No messages yet'
  return last.kind === 'proposal' ? `Pickup: ${proposalLabel(last)}` : last.text
}

/** Newest conversation first; a chat without messages goes last. */
export function sortChats(chats) {
  const newest = (chat) => lastMessage(chat)?.at ?? ''
  return [...chats].sort((a, b) => newest(b).localeCompare(newest(a)))
}

/** "Buying" and "Selling" sections, each newest first; an empty section is left out. */
export function groupChats(chats) {
  return [
    { id: 'buying', label: 'Buying', chats: sortChats(chats.filter((chat) => chat.role === 'buying')) },
    { id: 'selling', label: 'Selling', chats: sortChats(chats.filter((chat) => chat.role === 'selling')) },
  ].filter((group) => group.chats.length > 0)
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function daysBetween(earlier, later) {
  return Math.round((startOfDay(later) - startOfDay(earlier)) / 86400000)
}

/** "2 min" within the hour, "09:12" today, then "Yesterday", "Mon" and "14 Nov". */
export function chatTime(at, now = new Date()) {
  const date = new Date(at)
  const minutes = Math.floor((now - date) / 60000)
  const days = daysBetween(date, now)
  if (minutes < 60) return `${Math.max(1, minutes)} min`
  if (days === 0) return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  if (days === 1) return 'Yesterday'
  if (days < 7) return date.toLocaleDateString('en-GB', { weekday: 'short' })
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** The chats with one of them marked as read. The same list when it already was. */
export function markRead(chats, id) {
  if (!chats.some((chat) => chat.id === id && chat.unread)) return chats
  return chats.map((chat) => (chat.id === id ? { ...chat, unread: false } : chat))
}

/** How many things the user picks up (buying chats with a pickup) from today to six days ahead. */
export function pickupsThisWeek(chats, now = new Date()) {
  const from = isoDay(now)
  const to = addDays(from, 6)
  return chats.filter((chat) => {
    const day = chat.role === 'buying' && latestProposal(chat)?.day
    return day && day >= from && day <= to
  }).length
}

/** "3 pickups this week" for the header; empty when there are none. */
export function pickupsLabel(count) {
  if (!count) return ''
  return `${count} ${count === 1 ? 'pickup' : 'pickups'} this week`
}

/**
 * Who the chat is with: { name, tint, about }. For a seller, `about` is built
 * from their move-out day and the distance to the nearest item of the chat.
 * @param {object} chat
 * @param {object[]} items all listings, to look the chat's items up
 */
export function chatPerson(chat, items = []) {
  if (chat.person) return chat.person
  const seller = getSeller(chat.sellerId)
  const distances = chatItems(chat, items).map((item) => item.distance)
  const about = [
    seller.moveOut ? `Moving out ${shortDay(seller.moveOut)}` : seller.street,
    distances.length > 0 && formatDistance(Math.min(...distances)),
  ]
  return { name: seller.name, tint: seller.tint, about: about.filter(Boolean).join(' · ') }
}

/** The listings a chat is about, in the chat's order. */
export function chatItems(chat, items) {
  return chat.itemIds.map((id) => items.find((item) => item.id === id)).filter(Boolean)
}

/** What the chat is about, for the list: "Sofa", or the titles of its items. */
export function chatSubject(chat, items = []) {
  return chat.subject ?? chat.item?.title ?? chatItems(chat, items).map((item) => item.title).join(', ')
}

/**
 * The buyer the user talked to last, offered first in "Who picked it up?":
 * { name, tint, day }, or null when nobody has asked about a listing.
 */
export function recentBuyer(chats) {
  const chat = sortChats(chats.filter((c) => c.role === 'selling' && c.person && lastMessage(c)))[0]
  return chat ? { name: chat.person.name, tint: chat.person.tint, day: isoDay(new Date(lastMessage(chat).at)) } : null
}
