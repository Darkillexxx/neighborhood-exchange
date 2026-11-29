import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import PageFooter from '../components/PageFooter.jsx'
import RadioRow from '../components/RadioRow.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import useSettings from '../useSettings.js'
import { LANGUAGES } from '../data/settings.js'
import './Settings.css'

// Only the choice is stored for now; translating the app is separate work (#23)
export default function SettingsLanguage() {
  const navigate = useNavigate()
  const [settings, update] = useSettings()
  const [choice, setChoice] = useState(settings.language)

  const save = () => {
    update({ language: choice })
    navigate('/settings')
  }

  return (
    <main className="screen sub-screen">
      <ScreenHeader to="/settings" label="Settings" />
      <ScreenTitle>Language.</ScreenTitle>
      <div className="settings-edit__list" role="radiogroup" aria-label="App language">
        {LANGUAGES.map((language) => (
          <RadioRow
            key={language.id}
            name="language"
            value={language.id}
            checked={choice === language.id}
            onChange={setChoice}
            title={<span lang={language.id}>{language.label}</span>}
            trailing={language.english}
          />
        ))}
      </div>
      <p className="settings-edit__note">Listings stay in the language they were written in.</p>
      <PageFooter>
        <Button onClick={save}>Save</Button>
      </PageFooter>
    </main>
  )
}
