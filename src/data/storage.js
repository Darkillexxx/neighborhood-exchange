// Every localStorage access goes through here: storage can be full, switched
// off (private mode) or hold something an older version wrote.

export function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

/** @returns {boolean} false when the browser refused to store it */
export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
