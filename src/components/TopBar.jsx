import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import pinIcon from '../assets/icons/pin.svg'
import bellIcon from '../assets/icons/bell.svg'
import useSettings from '../useSettings.js'
import { getNotifications, loadReadIds } from '../data/notifications.js'
import './TopBar.css'

export default function TopBar() {
  const [settings] = useSettings()
  const readIds = loadReadIds()
  const unread = getNotifications().filter((n) => !readIds.includes(n.id)).length

  return (
    <header className="top-bar">
      <Link to="/settings/neighbourhood" className="top-bar__location" aria-label={`Neighbourhood: ${settings.neighbourhood}. Change`}>
        <Icon src={pinIcon} />
        <span>{settings.neighbourhood}</span>
      </Link>
      <Link to="/you/notifications" className="top-bar__icon" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
        <Icon src={bellIcon} />
        {unread > 0 && <span className="top-bar__dot" aria-hidden="true" />}
      </Link>
    </header>
  )
}
