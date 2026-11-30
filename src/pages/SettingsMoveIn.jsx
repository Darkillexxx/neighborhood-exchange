import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import HighlightCard from '../components/HighlightCard.jsx'
import MonthCalendar from '../components/MonthCalendar.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import useSettings from '../useSettings.js'
import { moveOutCounts, movingOutWeekBefore } from '../data/calendar.js'
import { numberWord } from '../data/handovers.js'
import './Settings.css'

export default function SettingsMoveIn() {
  const navigate = useNavigate()
  const [settings, update] = useSettings()
  const [day, setDay] = useState(settings.movedIn)
  const before = movingOutWeekBefore(day)

  const save = () => {
    update({ movedIn: day })
    navigate('/settings')
  }

  return (
    <main className="screen sub-screen">
      <ScreenHeader to="/settings" label="Settings" />
      <ScreenTitle>Move-in day.</ScreenTitle>

      <div>
        <MonthCalendar value={day} onChange={setDay} marked={moveOutCounts()} markText={(n) => `${n} ${n === 1 ? 'neighbour' : 'neighbours'} moving out`} />
        <p className="calendar__legend">Neighbours moving out that day</p>
      </div>

      {before > 0 && (
        <HighlightCard>
          <p className="settings-edit__hint">
            {numberWord(before)} {before === 1 ? 'neighbour moves' : 'neighbours move'} out the week before. Good timing for a full
            Starter Pack.
          </p>
        </HighlightCard>
      )}

      <PageFooter>
        <Button onClick={save}>Save</Button>
      </PageFooter>
    </main>
  )
}
