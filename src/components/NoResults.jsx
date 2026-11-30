import { useState } from 'react'
import Button from './Button.jsx'
import EmptyState from './EmptyState.jsx'
import Switch from './Switch.jsx'
import { loadAlerts, noResultsTexts, saveAlerts } from '../data/search.js'
import './NoResults.css'

/**
 * What a search or a filter shows when nothing matches: the reason, a switch
 * to be told when something appears, and a button that widens the radius.
 * Pass the search `query` or the `filter` that is on, and the `radius` in metres.
 */
export default function NoResults({ query, filter, radius, onWiden }) {
  const texts = noResultsTexts({ query, filter, radius })
  const [alerts, setAlerts] = useState(loadAlerts)

  // There are no notifications yet: the choice is only stored
  const setAlert = (on) => {
    const next = { ...alerts, [texts.key]: on }
    setAlerts(next)
    saveAlerts(next)
  }

  return (
    <div className="no-results" role="status">
      <EmptyState title={texts.title} text={texts.text} action={texts.widen && <Button onClick={() => onWiden(texts.wider)}>{texts.widen}</Button>}>
        <div className="no-results__alert">
          <Switch id="no-results-alert" label="Tell me when it appears" checked={Boolean(alerts[texts.key])} onChange={setAlert} />
        </div>
      </EmptyState>
    </div>
  )
}
