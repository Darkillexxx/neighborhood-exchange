import { describe, expect, test } from 'vitest'
import { DEFAULT_SETTINGS, displayName, normalizeSettings, validateName } from './settings.js'

describe('normalizeSettings', () => {
  test('gives the defaults when nothing is stored', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS)
  })

  test('keeps valid values and replaces broken ones', () => {
    const settings = normalizeSettings({ firstName: 'Ana', neighbourhood: 'Mars', radius: 99999, language: 'de' })
    expect(settings.firstName).toBe('Ana')
    expect(settings.neighbourhood).toBe('Neukölln')
    expect(settings.radius).toBe(5000)
    expect(settings.language).toBe('de')
  })

  test('fills in notification switches that were not stored', () => {
    expect(normalizeSettings({ notify: { priceDrops: false } }).notify).toEqual({
      priceDrops: false,
      newNearby: true,
      messages: true,
    })
  })
})

describe('displayName', () => {
  test('shows the first name and the last initial', () => {
    expect(displayName('Mia', 'Kowalski')).toBe('Mia K.')
  })

  test('shows only the first name without a last name', () => {
    expect(displayName(' Mia ', ' ')).toBe('Mia')
  })
})

describe('validateName', () => {
  test('accepts a normal name, also with accents', () => {
    expect(validateName('Zoë', 'Łukasiewicz')).toEqual({})
  })

  test('needs a first name', () => {
    expect(validateName('  ', 'K').firstName).toBeDefined()
  })

  test('rejects digits and very long names', () => {
    expect(validateName('M1a', '').firstName).toBeDefined()
    expect(validateName('A'.repeat(31), '').firstName).toBeDefined()
  })
})
