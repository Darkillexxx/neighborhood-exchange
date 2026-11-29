import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import Button from '../components/Button.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import TextField from '../components/TextField.jsx'
import useSettings from '../useSettings.js'
import { NAME_MAX, displayName, validateName } from '../data/settings.js'
import './Settings.css'

export default function SettingsName() {
  const navigate = useNavigate()
  const [settings, update] = useSettings()
  const [first, setFirst] = useState(settings.firstName)
  const [last, setLast] = useState(settings.lastName)
  const [tried, setTried] = useState(false)
  const errors = validateName(first, last)

  const save = (event) => {
    event.preventDefault()
    setTried(true)
    if (Object.keys(errors).length) return
    update({ firstName: first.trim(), lastName: last.trim() })
    navigate('/settings')
  }

  return (
    <form className="screen sub-screen" onSubmit={save} noValidate>
      <ScreenHeader to="/settings" label="Settings" />
      <ScreenTitle>Your name.</ScreenTitle>

      <TextField
        id="first-name"
        label="First name"
        value={first}
        maxLength={NAME_MAX + 5}
        autoComplete="given-name"
        onChange={(e) => setFirst(e.target.value)}
        error={tried ? errors.firstName : undefined}
      />
      <TextField
        id="last-name"
        label="Last name"
        value={last}
        maxLength={NAME_MAX + 5}
        autoComplete="family-name"
        onChange={(e) => setLast(e.target.value)}
        error={tried ? errors.lastName : undefined}
        hint="Only the first letter is shown."
      />

      <div className="settings-edit__preview" aria-live="polite">
        <Avatar name={first.trim() || '?'} size={48} />
        <div>
          <p className="settings-edit__preview-name">{displayName(first, last) || '…'}</p>
          <p className="settings-edit__preview-note">This is how neighbours see you.</p>
        </div>
      </div>

      <PageFooter>
        <Button type="submit">Save</Button>
      </PageFooter>
    </form>
  )
}
