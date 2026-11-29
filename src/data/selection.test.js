import { describe, expect, test } from 'vitest'
import { isSelected, toggleInList } from './selection.js'

describe('toggleInList', () => {
  test('adds an id that is not in the list', () => {
    expect(toggleInList(['sofas'], 'beds')).toEqual(['sofas', 'beds'])
  })

  test('removes an id that is already in the list', () => {
    expect(toggleInList(['sofas', 'beds'], 'sofas')).toEqual(['beds'])
  })

  test('does not change the list it was given', () => {
    const list = ['sofas']
    toggleInList(list, 'beds')
    expect(list).toEqual(['sofas'])
  })
})

describe('isSelected', () => {
  test('compares the id for a single-select value', () => {
    expect(isSelected('free', 'free')).toBe(true)
    expect(isSelected('free', 'all')).toBe(false)
  })

  test('looks the id up in a multi-select list', () => {
    expect(isSelected(['sofas', 'beds'], 'beds')).toBe(true)
    expect(isSelected([], 'beds')).toBe(false)
  })
})
