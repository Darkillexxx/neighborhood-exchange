import ListRow from '../components/ListRow.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import Switch from '../components/Switch.jsx'
import useSettings from '../useSettings.js'
import { displayName, getLanguage } from '../data/settings.js'
import { shortDay } from '../data/calendar.js'
import { formatRadius } from '../data/map.js'
import './Settings.css'

const SWITCHES = [
  { id: 'priceDrops', label: 'Price drops' },
  { id: 'newNearby', label: 'New things nearby' },
  { id: 'messages', label: 'Chat messages' },
]

function Value({ children }) {
  return (
    <span className="settings__value">
      {children} <span aria-hidden="true">→</span>
    </span>
  )
}

export default function Settings() {
  const [settings, update] = useSettings()

  const sections = [
    {
      label: 'Account',
      rows: [
        { to: '/settings/name', title: 'Name', value: displayName(settings.firstName, settings.lastName) },
        { to: '/settings/neighbourhood', title: 'Neighbourhood', value: settings.neighbourhood },
      ],
    },
    {
      label: 'Moving',
      rows: [
        { to: '/settings/move-in', title: 'Move-in day', value: shortDay(settings.movedIn) },
        { to: '/settings/radius', title: 'Search radius', value: formatRadius(settings.radius) },
      ],
    },
  ]

  return (
    <main className="screen sub-screen settings">
      <ScreenHeader to="/you" />
      <ScreenTitle>Settings.</ScreenTitle>

      {sections.map((section) => (
        <section key={section.label} className="settings__section">
          <SectionLabel>{section.label}</SectionLabel>
          <ul className="settings__list">
            {section.rows.map((row) => (
              <ListRow key={row.to} to={row.to} title={row.title} trailing={<Value>{row.value}</Value>} />
            ))}
          </ul>
        </section>
      ))}

      <section className="settings__section">
        <SectionLabel>Notify me about</SectionLabel>
        <ul className="settings__list">
          {SWITCHES.map((item) => (
            <li key={item.id} className="settings__switch">
              <Switch
                id={`notify-${item.id}`}
                label={item.label}
                checked={settings.notify[item.id]}
                onChange={(on) => update({ notify: { ...settings.notify, [item.id]: on } })}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="settings__section">
        <SectionLabel>Language</SectionLabel>
        <ul className="settings__list">
          <ListRow to="/settings/language" title="App language" trailing={<Value>{getLanguage(settings.language).label}</Value>} />
        </ul>
      </section>

      <p className="settings__footer">kiez · Field Notes · v2</p>
    </main>
  )
}
