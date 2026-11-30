import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BottomSheet from '../components/BottomSheet.jsx'
import Button from '../components/Button.jsx'
import ChipGroup from '../components/ChipGroup.jsx'
import MonthCalendar from '../components/MonthCalendar.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import Slider from '../components/Slider.jsx'
import TextField from '../components/TextField.jsx'
import useStarterPlan from '../useStarterPlan.js'
import { longDay } from '../data/calendar.js'
import { BUDGET_MAX, BUDGET_MIN, BUDGET_STEP, HOME_TYPES } from '../data/starterPack.js'
import './Starter.css'

const euro = (value) => `€${value}`

/** Starter Pack, step 1 of 3: "Tell us about your move." */
export default function StarterMove() {
  const navigate = useNavigate()
  const location = useLocation()
  const [plan, update] = useStarterPlan()
  const [pickingDay, setPickingDay] = useState(false)
  const [tried, setTried] = useState(false)
  const { answers } = plan

  // Stored on every change, so Back and a reload keep the answers
  const set = (changes) => update({ answers: { ...answers, ...changes } })
  const addressError = tried && !answers.address.trim() ? 'Enter where you are moving to.' : ''

  const next = () => {
    setTried(true)
    if (answers.address.trim()) navigate('/starter-pack/essentials')
  }

  return (
    <main className="screen sub-screen starter">
      <ScreenHeader onBack={() => (location.key === 'default' ? navigate('/') : navigate(-1))} right={<span>1 / 3</span>} />
      <ScreenTitle>Tell us about your move.</ScreenTitle>

      <TextField
        id="move-address"
        label="New address"
        value={answers.address}
        onChange={(event) => set({ address: event.target.value })}
        error={addressError}
        autoComplete="postal-code"
      />

      {/* Looks like a field, opens the calendar */}
      <div className="text-field text-field--underline">
        <span className="text-field__label" id="move-day-label">
          Move-in day
        </span>
        <button type="button" className="starter__day" aria-labelledby="move-day-label move-day" onClick={() => setPickingDay(true)}>
          <span id="move-day">{longDay(answers.moveIn)}</span>
        </button>
      </div>

      <div className="starter__group">
        <SectionLabel as="p">Your new home</SectionLabel>
        <ChipGroup label="Your new home" options={HOME_TYPES} value={answers.homeType} onChange={(homeType) => set({ homeType })} wrap />
      </div>

      <div className="starter__group">
        <SectionLabel as="p">Total budget</SectionLabel>
        <output className="starter__budget" htmlFor="move-budget">
          {euro(answers.budget)}
        </output>
        <Slider
          id="move-budget"
          label="Total budget"
          hideLabel
          min={BUDGET_MIN}
          max={BUDGET_MAX}
          step={BUDGET_STEP}
          value={answers.budget}
          onChange={(budget) => set({ budget })}
          format={euro}
        />
      </div>

      <PageFooter>
        <Button onClick={next}>Continue</Button>
      </PageFooter>

      <BottomSheet open={pickingDay} onClose={() => setPickingDay(false)} title="Move-in day">
        <MonthCalendar value={answers.moveIn} onChange={(moveIn) => set({ moveIn })} />
        <Button onClick={() => setPickingDay(false)}>Done</Button>
      </BottomSheet>
    </main>
  )
}
