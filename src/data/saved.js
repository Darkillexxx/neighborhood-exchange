// Saved items (Saved · You). The ids are stored by useSaved.js.

// What a first visit starts with, so the page looks like the design.
// Items the user already picked up (handovers.js) are not in it.
export const DEFAULT_SAVED = [
  'armchair',
  'coffee-table',
  'floor-lamp',
  'rug',
  'bookshelf',
  'mirror',
  'washing-machine',
  'desk-lamp',
  'kettle',
  'bedside-lamp',
  'desk-chair',
]

/**
 * The badge under a saved item, or null when there is nothing to tell:
 * "Gone", "Reserved by you" / "Reserved", or a price drop "€15 → €12".
 * @returns {{ kind: 'gone' | 'reserved' | 'drop', label: string } | null}
 */
export function savedBadge(item) {
  if (item.status === 'gone') return { kind: 'gone', label: 'Gone' }
  if (item.status === 'reserved') {
    return { kind: 'reserved', label: item.reservedBy === 'me' ? 'Reserved by you' : 'Reserved' }
  }
  if (item.previousPrice > item.price) {
    return { kind: 'drop', label: `€${item.previousPrice} → €${item.price}` }
  }
  return null
}
