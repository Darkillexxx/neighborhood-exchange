import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import PageFooter from '../components/PageFooter.jsx'
import RadioRow from '../components/RadioRow.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import TextField from '../components/TextField.jsx'
import useSettings from '../useSettings.js'
import { NEIGHBOURHOODS } from '../data/settings.js'
import './Settings.css'

export default function SettingsNeighbourhood() {
  const navigate = useNavigate()
  const [settings, update] = useSettings()
  const [choice, setChoice] = useState(settings.neighbourhood)
  const [query, setQuery] = useState('')
  const shown = NEIGHBOURHOODS.filter((n) => n.id.toLowerCase().includes(query.trim().toLowerCase()))

  const save = () => {
    update({ neighbourhood: choice })
    navigate('/settings')
  }

  return (
    <main className="screen sub-screen">
      <ScreenHeader to="/settings" label="Settings" />
      <ScreenTitle>Your Kiez.</ScreenTitle>
      <TextField id="kiez-search" label="Search a Kiez" variant="plain" type="search" placeholder="Search a Kiez" value={query} onChange={(e) => setQuery(e.target.value)} />

      {shown.length ? (
        <div className="settings-edit__list" role="radiogroup" aria-label="Neighbourhood">
          {shown.map((n) => (
            <RadioRow
              key={n.id}
              name="neighbourhood"
              value={n.id}
              checked={choice === n.id}
              onChange={setChoice}
              title={n.id}
              sub={`${n.listings.toLocaleString('en-GB')} listings`}
            />
          ))}
        </div>
      ) : (
        <p className="settings-edit__note">No Kiez called “{query.trim()}” yet.</p>
      )}

      <PageFooter>
        <Button onClick={save}>Save</Button>
      </PageFooter>
    </main>
  )
}
