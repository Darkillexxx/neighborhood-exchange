import { describe, expect, test } from 'vitest'
import {
  MAX_PHOTOS,
  applyDraft,
  cleanPrice,
  createListing,
  draftFromItem,
  emptyDraft,
  formatPostedAgo,
  priceHint,
  stepPrice,
  validateListing,
  validatePrice,
  validateWhat,
} from './listing.js'

const filled = (changes = {}) => ({
  ...emptyDraft(),
  title: 'Linen two-seater sofa',
  price: '85',
  ...changes,
})

describe('validateListing', () => {
  test('accepts a filled form without photos or description', () => {
    expect(validateListing(filled())).toEqual({})
  })

  test('asks for a title of at least 3 characters, ignoring spaces', () => {
    expect(validateListing(filled({ title: '  ab  ' }))).toHaveProperty('title')
  })

  test('asks for a price when the item is for sale', () => {
    expect(validateListing(filled({ price: '' }))).toHaveProperty('price')
    expect(validateListing(filled({ price: '0' }))).toHaveProperty('price')
  })

  test('needs no price for an item that is given away', () => {
    expect(validateListing(filled({ mode: 'free', price: '' }))).toEqual({})
  })

  test('refuses very high prices', () => {
    expect(validateListing(filled({ price: '20000' })).price).toMatch('at most')
  })

  test('refuses more photos than allowed', () => {
    const photos = Array.from({ length: MAX_PHOTOS + 1 }, (_, i) => `photo-${i}`)
    expect(validateListing(filled({ photos }))).toHaveProperty('photos')
  })
})

describe('the two steps', () => {
  const now = new Date(2026, 10, 15, 10)

  test('step 1 checks only the title and photos', () => {
    expect(validateWhat(filled({ price: '' }))).toEqual({})
    expect(validateWhat(filled({ title: 'ab' }))).toHaveProperty('title')
  })

  test('step 2 needs a pickup area', () => {
    expect(validatePrice(filled({ pickupArea: '  ' }), now)).toHaveProperty('pickupArea')
  })

  test('step 2 refuses a last day in the past, accepts today', () => {
    expect(validatePrice(filled({ availableUntil: '2026-11-14' }), now)).toHaveProperty('availableUntil')
    expect(validatePrice(filled({ availableUntil: '2026-11-15' }), now)).toEqual({})
  })

  test('a new form is available for a week and offered in Starter Packs', () => {
    expect(emptyDraft(now)).toMatchObject({ availableUntil: '2026-11-22', inStarterPacks: true })
  })
})

describe('stepPrice', () => {
  test('counts up and down by the step', () => {
    expect(stepPrice('8', 1)).toBe('9')
    expect(stepPrice('8', -1)).toBe('7')
  })

  test('never goes below €1 and starts at €1 from an empty field', () => {
    expect(stepPrice('1', -1)).toBe('1')
    expect(stepPrice('', 1)).toBe('1')
  })
})

describe('priceHint', () => {
  const items = [
    { category: 'lighting', price: 6 },
    { category: 'lighting', price: 12 },
    { category: 'lighting', price: 0 },
    { category: 'lighting', price: 99, mine: true },
    { category: 'kitchen', price: 8 },
  ]

  test('gives the range of other people\'s items in the category', () => {
    expect(priceHint(items, 'lighting')).toBe('Similar lamps nearby go for €6 to €12.')
    expect(priceHint(items, 'kitchen')).toBe('Similar kitchen things nearby go for about €8.')
  })

  test('is null when there is nothing to compare with', () => {
    expect(priceHint(items, 'appliances')).toBeNull()
  })
})

describe('cleanPrice', () => {
  test('keeps digits only', () => {
    expect(cleanPrice('€ 85,50')).toBe('8550')
  })

  test('drops leading zeros', () => {
    expect(cleanPrice('0085')).toBe('85')
  })
})

describe('createListing', () => {
  const now = new Date('2026-11-15T10:00:00Z')

  test('builds an item of the user, at their location', () => {
    const item = createListing(filled({ title: '  Linen sofa ' }), { now })

    expect(item).toMatchObject({
      mine: true,
      title: 'Linen sofa',
      price: 85,
      category: 'furniture',
      distance: 0,
      postedAgo: 'Just listed',
      seller: { name: 'You', since: 2026 },
    })
  })

  test('makes a readable, unique id from the title and the time', () => {
    expect(createListing(filled({ title: 'Linen sofa!' }), { now }).id).toBe(`my-linen-sofa-${now.getTime()}`)
  })

  test('a given-away item costs nothing, whatever the price field says', () => {
    expect(createListing(filled({ mode: 'free', price: '85' }), { now }).price).toBe(0)
  })

  test('the first photo becomes the cover', () => {
    const item = createListing(filled({ photos: ['cover', 'second'] }), { now })
    expect(item.photos[0]).toBe('cover')
    expect(item.photos).toEqual(['cover', 'second'])
  })

  test('without photos the item gets the placeholder of its category', () => {
    const item = createListing(filled({ category: 'appliances' }), { now })
    expect(item.photos).toEqual([])
    expect(item.illustration).toBe('appliance-washer')
  })
})

describe('draftFromItem', () => {
  const now = new Date('2026-11-15T10:00:00Z')

  test('gives back the form that created the item', () => {
    const draft = filled({ photos: ['cover'], description: 'Comfy' })
    expect(draftFromItem(createListing(draft, { now }))).toEqual(draft)
  })

  test('a free item opens with Give away selected and an empty price', () => {
    const item = createListing(filled({ mode: 'free' }), { now })
    expect(draftFromItem(item)).toMatchObject({ mode: 'free', price: '' })
  })
})

describe('applyDraft', () => {
  const now = new Date('2026-11-15T10:00:00Z')
  const original = createListing(filled(), { now })

  test('changes the fields from the form', () => {
    const edited = applyDraft(original, { ...draftFromItem(original), title: 'Green sofa', price: '60' })
    expect(edited).toMatchObject({ title: 'Green sofa', price: 60 })
  })

  test('keeps the id and the posting time, so links and saved items still work', () => {
    const edited = applyDraft(original, { ...draftFromItem(original), title: 'Green sofa' })
    expect(edited.id).toBe(original.id)
    expect(edited.postedAt).toBe(original.postedAt)
    expect(edited.mine).toBe(true)
  })
})

describe('formatPostedAgo', () => {
  const now = new Date('2026-11-15T10:00:00Z')
  const ago = (minutes) => new Date(now - minutes * 60000).toISOString()

  test('within the first hour the item is just listed', () => {
    expect(formatPostedAgo(ago(59), now)).toBe('Just listed')
  })

  test('counts hours, then days', () => {
    expect(formatPostedAgo(ago(60), now)).toBe('1 hour ago')
    expect(formatPostedAgo(ago(5 * 60), now)).toBe('5 hours ago')
    expect(formatPostedAgo(ago(24 * 60), now)).toBe('Yesterday')
    expect(formatPostedAgo(ago(3 * 24 * 60), now)).toBe('3 days ago')
  })
})
