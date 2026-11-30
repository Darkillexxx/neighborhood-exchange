import { useState } from 'react'
import useSettings from './useSettings.js'
import { loadPlan, planDefaults, savePlan } from './data/starterPack.js'

// The Starter Pack plan (answers, pack, reserved, van), read once per screen
// and stored on every change, so the flow survives Back and a reload.
export default function useStarterPlan() {
  const [settings] = useSettings()
  const [plan, setPlan] = useState(() => loadPlan(planDefaults(settings)))

  const update = (changes) => {
    const next = { ...plan, ...changes }
    setPlan(next)
    savePlan(next)
    return next
  }

  return [plan, update, settings]
}
