import { describe, expect, test } from 'vitest'
import { DEFAULT_VAN, VAN_OPTIONS, bookLabel, getVanOption, routeDay, routeSummary, vanLinkLabel, vanRoute } from './van.js'

const stop = (name, street, time, distance, bearing) => ({
  sellerId: name.toLowerCase(),
  seller: { name, street, tint: 'pink' },
  time,
  items: [{ distance, bearing }],
})

const STOPS = [stop('Lena', 'Weserstraße', '10:00', 600, 0), stop('Jonas', 'Sonnenallee', '11:30', 800, 90), stop('Amira', 'Karl-Marx-Str.', '14:00', 600, 180)]

describe('van options', () => {
  test('the three options of the design, the small van first', () => {
    expect(VAN_OPTIONS.map((option) => [option.title, option.price])).toEqual([
      ['Small van · 2 h', 19],
      ['Cargo bike · 2 h', 9],
      ['Van + two helpers', 45],
    ])
    expect(getVanOption(DEFAULT_VAN).price).toBe(19)
  })

  test('the button follows the choice', () => {
    expect(bookLabel(getVanOption('van'))).toBe('Book van · €19')
    expect(bookLabel(getVanOption('bike'))).toBe('Book cargo bike · €9')
  })

  test('the link on "All set" shows the price of the small van, then what is booked', () => {
    expect(vanLinkLabel(null)).toBe('Van from €19')
    expect(vanLinkLabel('bike')).toBe('Cargo bike booked · €9')
    expect(vanLinkLabel('rocket')).toBe('Van from €19')
  })
})

describe('the route', () => {
  test('every pickup in order, then home an hour after the last one', () => {
    expect(vanRoute(STOPS, '12043 Neukölln').map((point) => [point.label, point.time])).toEqual([
      ['Lena · Weserstraße', '10:00'],
      ['Jonas · Sonnenallee', '11:30'],
      ['Amira · Karl-Marx-Str.', '14:00'],
      ['Home · 12043 Neukölln', '15:00'],
    ])
    expect(vanRoute([], '12043 Neukölln')).toEqual([])
  })

  test('length and a rough time come from the stops', () => {
    // 600 m north, 1 km to the east stop, 1 km to the south stop, 600 m home
    expect(routeSummary(STOPS)).toBe('3.2 km · about 2 h')
    expect(routeSummary(STOPS.slice(0, 1))).toBe('1.2 km · about 1 h')
  })

  test('the day in the header', () => {
    expect(routeDay('2026-11-14')).toBe('Sat, 14 Nov')
  })
})
