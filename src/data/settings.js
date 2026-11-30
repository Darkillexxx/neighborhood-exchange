// What the user can change in Settings, with the design's values as defaults.
// One store for the whole app: Home, Nearby and Sell read from it.

import { CURRENT_USER } from './user.js'
import { RADIUS_DEFAULT, clampRadius } from './map.js'
import { readJson, writeJson } from './storage.js'

const KEY = 'nx-settings'

export const NAME_MAX = 30

// Listing counts per Kiez, as in the design
export const NEIGHBOURHOODS = [
  { id: 'Neukölln', listings: 2400 },
  { id: 'Kreuzberg', listings: 1980 },
  { id: 'Friedrichshain', listings: 1610 },
  { id: 'Wedding', listings: 1240 },
  { id: 'Prenzlauer Berg', listings: 2050 },
  { id: 'Schöneberg', listings: 1330 },
]

// `label` in its own language, `english` on the right of the row
export const LANGUAGES = [
  { id: 'en', label: 'English', english: 'English' },
  { id: 'de', label: 'Deutsch', english: 'German' },
  { id: 'tr', label: 'Türkçe', english: 'Turkish' },
  { id: 'es', label: 'Español', english: 'Spanish' },
  { id: 'pl', label: 'Polski', english: 'Polish' },
  { id: 'uk', label: 'Українська', english: 'Ukrainian' },
]

export const DEFAULT_SETTINGS = {
  firstName: CURRENT_USER.firstName,
  lastName: CURRENT_USER.lastName,
  neighbourhood: CURRENT_USER.neighbourhood,
  movedIn: CURRENT_USER.movedIn,
  radius: RADIUS_DEFAULT,
  notify: { priceDrops: true, newNearby: true, messages: true },
  language: 'en',
}

/** Stored settings over the defaults; anything unknown or broken falls back. */
export function normalizeSettings(stored) {
  const value = stored && typeof stored === 'object' ? stored : {}
  const text = (field) => (typeof value[field] === 'string' && value[field].trim() ? value[field] : DEFAULT_SETTINGS[field])
  return {
    firstName: text('firstName'),
    lastName: typeof value.lastName === 'string' ? value.lastName : DEFAULT_SETTINGS.lastName,
    neighbourhood: NEIGHBOURHOODS.some((n) => n.id === value.neighbourhood) ? value.neighbourhood : DEFAULT_SETTINGS.neighbourhood,
    movedIn: /^\d{4}-\d{2}-\d{2}$/.test(value.movedIn ?? '') ? value.movedIn : DEFAULT_SETTINGS.movedIn,
    radius: Number.isFinite(value.radius) ? clampRadius(value.radius) : DEFAULT_SETTINGS.radius,
    notify: { ...DEFAULT_SETTINGS.notify, ...(value.notify && typeof value.notify === 'object' ? value.notify : {}) },
    language: LANGUAGES.some((l) => l.id === value.language) ? value.language : DEFAULT_SETTINGS.language,
  }
}

export function loadSettings() {
  return normalizeSettings(readJson(KEY, null))
}

export function saveSettings(settings) {
  return writeJson(KEY, settings)
}

/** "Mia K.": first name and the initial of the last name, as neighbours see it. */
export function displayName(firstName, lastName = '') {
  const first = firstName.trim()
  const initial = lastName.trim().charAt(0).toUpperCase()
  return initial ? `${first} ${initial}.` : first
}

/**
 * What is wrong with the name, field by field. An empty object means it can be saved.
 * The last name is optional; neighbours only see its initial.
 */
export function validateName(firstName, lastName) {
  const errors = {}
  const first = firstName.trim()
  if (!first) errors.firstName = 'Enter your first name.'
  else if (first.length > NAME_MAX) errors.firstName = `Use at most ${NAME_MAX} characters.`
  else if (!/^[\p{L}][\p{L}\p{M}' .-]*$/u.test(first)) errors.firstName = 'Use letters only.'
  if (lastName.trim().length > NAME_MAX) errors.lastName = `Use at most ${NAME_MAX} characters.`
  else if (lastName.trim() && !/^[\p{L}][\p{L}\p{M}' .-]*$/u.test(lastName.trim())) errors.lastName = 'Use letters only.'
  return errors
}

export function getLanguage(id) {
  return LANGUAGES.find((language) => language.id === id) ?? LANGUAGES[0]
}
