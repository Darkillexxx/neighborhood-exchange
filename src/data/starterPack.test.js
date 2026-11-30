import { describe, expect, test } from 'vitest'
import { latestProposal, seedChats } from './chats.js'
import { ITEMS } from './items.js'
import {
  BUDGET_DEFAULT,
  DEFAULT_ESSENTIALS,
  allSetSummary,
  buildPack,
  essentialsByIds,
  groupLabel,
  missingReason,
  normalizePlan,
  packGroups,
  packLines,
  packStops,
  packSummary,
  packTotals,
  pickupDay,
  planPickups,
  storePack,
  tripMeters,
  typicalPrice,
} from './starterPack.js'

// Thursday 12 November 2026: the coming Saturday is the design's 14 Nov
const NOW = new Date(2026, 10, 12, 12, 0)
const DEFAULTS = { address: '12043 Neukölln', moveIn: '2026-11-14' }
const NEEDS = essentialsByIds(DEFAULT_ESSENTIALS)
const OPTIONS = { budget: BUDGET_DEFAULT, radius: 2000 }

describe('buildPack', () => {
  test('the design’s pack: six essentials, €170, from three neighbours', () => {
    const lines = buildPack(ITEMS, NEEDS, OPTIONS)
    expect(lines.map((line) => line.item?.id)).toEqual(['bed', 'two-seater-sofa', 'table-lamp', 'cookware', 'desk-and-chair', 'moving-boxes'])
    const totals = packTotals(lines, BUDGET_DEFAULT)
    expect(totals).toEqual({ found: 6, wanted: 6, total: 170, underBudget: 180 })
    expect(packSummary(totals)).toBe('6 of 6 found · €180 under budget')
    expect(packGroups(lines).map((group) => group.sellerId)).toEqual(['jonas', 'lena', 'amira'])
  })

  test('not everything found: nothing like it within the radius', () => {
    const needs = essentialsByIds(['sofa', 'washer', 'plants'])
    const lines = buildPack(ITEMS, needs, { budget: 600, radius: 500 })
    expect(lines.map((line) => [line.need.id, line.item?.id ?? null, line.reason])).toEqual([
      ['sofa', 'two-seater-sofa', null],
      ['washer', null, 'none'], // 800 m away
      ['plants', null, 'none'], // nobody offers one
    ])
    expect(missingReason(lines[1], 500)).toBe('Nothing within 500 m')
    expect(packSummary(packTotals(lines, 600))).toBe('1 of 3 found · €540 under budget')
  })

  test('over budget: the total never passes the budget, and the row says why', () => {
    const lines = buildPack(ITEMS, essentialsByIds(['bed', 'sofa', 'lamp']), { budget: 100, radius: 2000 })
    expect(lines.map((line) => line.item?.id ?? line.reason)).toEqual(['bed', 'budget', 'table-lamp'])
    expect(packTotals(lines, 100).total).toBeLessThanOrEqual(100)
    expect(missingReason(lines[1], 2000)).toBe('Over budget')
  })

  test('takes a cheaper match further away when the nearest does not fit', () => {
    const items = [
      { id: 'near', title: 'Floor lamp', price: 40, distance: 100, status: 'available' },
      { id: 'far', title: 'Desk lamp', price: 5, distance: 900, status: 'available' },
    ]
    expect(buildPack(items, essentialsByIds(['lamp']), { budget: 10, radius: 2000 })[0].item.id).toBe('far')
  })

  test('skips the user’s own listings and what is gone or reserved by someone else', () => {
    const items = [
      { id: 'mine', title: 'Sofa', price: 1, distance: 0, status: 'available', mine: true },
      { id: 'gone', title: 'Sofa', price: 1, distance: 10, status: 'gone' },
      { id: 'theirs', title: 'Sofa', price: 1, distance: 20, status: 'reserved' },
      { id: 'ok', title: 'Sofa', price: 1, distance: 30, status: 'reserved', reservedBy: 'me' },
    ]
    expect(buildPack(items, essentialsByIds(['sofa']), OPTIONS)[0].item.id).toBe('ok')
  })

  test('a listing serves one need only', () => {
    const lamp = { label: 'Lamp', price: 10, find: 'lamp' }
    const items = [{ id: 'one', title: 'Table lamp', price: 8, distance: 100, status: 'available' }]
    const lines = buildPack(items, [{ ...lamp, id: 'a' }, { ...lamp, id: 'b' }], OPTIONS)
    expect(lines.map((line) => line.item?.id ?? line.reason)).toEqual(['one', 'none'])
  })

  test('a bed is not a bedside lamp, and a work setup is not a desk lamp', () => {
    const items = [
      { id: 'bedside', title: 'Bedside lamp', price: 5, distance: 100, status: 'available' },
      { id: 'desk-lamp', title: 'Desk lamp', price: 6, distance: 100, status: 'available' },
    ]
    const lines = buildPack(items, essentialsByIds(['bed', 'work']), OPTIONS)
    expect(lines.map((line) => line.item)).toEqual([null, null])
  })
})

describe('the stored pack', () => {
  test('survives a reload: needs keep their texts, listings are looked up again', () => {
    const lines = buildPack(ITEMS, NEEDS, OPTIONS)
    const stored = JSON.parse(JSON.stringify(storePack(lines)))
    expect(stored[0]).toEqual({ need: { id: 'bed', label: 'Bed', price: 60 }, itemId: 'bed', reason: null })
    expect(packTotals(packLines(stored, ITEMS), BUDGET_DEFAULT).total).toBe(170)
  })

  test('a listing that disappeared counts as not found', () => {
    const lines = packLines([{ need: { id: 'bed', label: 'Bed', price: 60 }, itemId: 'sold-long-ago', reason: null }], ITEMS)
    expect(lines[0]).toMatchObject({ item: null, reason: 'none' })
  })

  test('a broken plan falls back to the defaults', () => {
    const plan = normalizePlan({ answers: { budget: 9999, essentials: ['bed', 'unicorn'], moveIn: 'soon' }, reserved: 'yes' }, DEFAULTS)
    expect(plan.answers).toEqual({ address: '12043 Neukölln', moveIn: '2026-11-14', homeType: 'flat', budget: 600, essentials: ['bed'] })
    expect(plan).toMatchObject({ source: 'list', pack: null, reserved: false, van: null })
    expect(normalizePlan(null, DEFAULTS).answers.essentials).toEqual(DEFAULT_ESSENTIALS)
  })
})

describe('reserving the pack', () => {
  const groups = packGroups(buildPack(ITEMS, NEEDS, OPTIONS))

  test('the seed chats get the reserved things and keep their pickup times', () => {
    const chats = planPickups(seedChats(NOW), groups, '2026-11-14', NOW)
    expect(chats.find((chat) => chat.id === 'jonas').itemIds).toEqual(['two-seater-sofa', 'table-lamp', 'moving-boxes'])
    expect(packStops(groups, chats).map((stop) => [stop.seller.name, stop.time, stop.confirmed])).toEqual([
      ['Lena', '10:00', false],
      ['Jonas', '11:30', false],
      ['Amira', '14:00', false],
    ])
  })

  test('a seller without a chat gets one, with the next free slot of the day', () => {
    const chats = planPickups([], groups, '2026-11-14', NOW)
    expect(chats.map((chat) => [chat.id, latestProposal(chat).time, latestProposal(chat).from])).toEqual([
      ['amira', '14:00', 'them'],
      ['lena', '11:30', 'them'],
      ['jonas', '10:00', 'them'],
    ])
    expect(latestProposal(chats.find((chat) => chat.id === 'lena'))).toMatchObject({ day: '2026-11-14', place: 'Weserstraße' })
  })

  test('reserving twice changes nothing', () => {
    const once = planPickups(seedChats(NOW), groups, '2026-11-14', NOW)
    expect(planPickups(once, groups, '2026-11-14', NOW)).toBe(once)
  })

  test('the pickup day is the move-in day, or the coming Saturday once that has passed', () => {
    expect(pickupDay('2026-11-21', NOW)).toBe('2026-11-21')
    expect(pickupDay('2026-11-12', NOW)).toBe('2026-11-12')
    expect(pickupDay('2026-11-01', NOW)).toBe('2026-11-14')
  })

  test('the summary names the neighbours and the length of the trip', () => {
    const stops = packStops(groups, planPickups(seedChats(NOW), groups, '2026-11-14', NOW))
    expect(tripMeters([])).toBe(0)
    expect(tripMeters([{ items: [{ distance: 300, bearing: 90 }] }])).toBe(600)
    expect(allSetSummary(stops)).toMatch(/^Lena, Jonas and Amira have your request\. One trip, \d\.\d km\.$/)
    expect(allSetSummary(stops.slice(0, 1))).toMatch(/^Lena has your request\./)
  })
})

describe('labels', () => {
  test('typical prices and group headings', () => {
    expect(typicalPrice({ price: 60 })).toBe('about €60')
    expect(typicalPrice({ price: 0 })).toBe('often free')
    const [jonas] = packGroups(buildPack(ITEMS, NEEDS, OPTIONS))
    expect(groupLabel(jonas)).toBe('Jonas · 450 m · Moving out 20 Nov')
    expect(jonas.total).toBe(68)
  })
})
