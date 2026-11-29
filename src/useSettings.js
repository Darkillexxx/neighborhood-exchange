import { useState } from 'react'
import { loadSettings, saveSettings } from './data/settings.js'

// The user's settings, read once per screen and written on "Save".
export default function useSettings() {
  const [settings, setSettings] = useState(loadSettings)

  const update = (changes) => {
    const next = { ...settings, ...changes }
    setSettings(next)
    return saveSettings(next)
  }

  return [settings, update]
}
