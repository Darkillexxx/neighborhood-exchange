// Small helpers for chips, checks and other controls that select ids.

/** A new list with `id` added, or removed if it was already there. */
export function toggleInList(list, id) {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
}

/** True when `id` is the selected value (single-select) or in the list (multi-select). */
export function isSelected(value, id) {
  return Array.isArray(value) ? value.includes(id) : value === id
}
