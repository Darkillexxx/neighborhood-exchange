import { useEffect, useState } from 'react'
import { DEFAULT_SAVED } from './data/saved.js'

const KEY = 'nx-saved-items'

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY))
    // a first visit starts with the design's saved items
    return Array.isArray(stored) ? stored : DEFAULT_SAVED
  } catch {
    return DEFAULT_SAVED
  }
}

// Saved (hearted) items, remembered in the browser between visits.
export default function useSaved() {
  const [saved, setSaved] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved))
    } catch {
      // storage can be unavailable (private mode); saving just won't persist
    }
  }, [saved])

  const toggle = (id) =>
    setSaved((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  return { saved, isSaved: (id) => saved.includes(id), toggle }
}
