import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import Slider from '../components/Slider.jsx'
import useSettings from '../useSettings.js'
import { ITEMS } from '../data/items.js'
import { formatWalk } from '../data/format.js'
import { RADIUS_MAX, RADIUS_MIN, RADIUS_STEP, estimateListings, formatRadius, isWithinRadius, itemOffset } from '../data/map.js'
import './SettingsRadius.css'

// The radar shows 3 km at its edge; listings further out sit on the rim
const RADAR_KM = 3
const SIZE = 300

function toRadar(meters) {
  return (Math.min(meters, RADAR_KM * 1000) / (RADAR_KM * 1000)) * (SIZE / 2 - 6)
}

export default function SettingsRadius() {
  const navigate = useNavigate()
  const [settings, update] = useSettings()
  const [radius, setRadius] = useState(settings.radius)

  const save = () => {
    update({ radius })
    navigate('/settings')
  }

  return (
    <main className="screen sub-screen radius">
      <ScreenHeader to="/settings" label="Settings" />
      <ScreenTitle>How far will you walk?</ScreenTitle>

      <svg className="radius__radar" viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`} aria-hidden="true">
        <circle r={toRadar(radius)} className="radius__area" />
        {[1, 2, 3].map((km) => (
          <g key={km}>
            <circle r={toRadar(km * 1000)} className="radius__ring" />
            <text x="4" y={-toRadar(km * 1000) + 12} className="radius__ring-label">
              {km} km
            </text>
          </g>
        ))}
        {ITEMS.map((item) => {
          const { x, y } = itemOffset(item)
          const scale = toRadar(item.distance) / Math.max(item.distance, 1)
          return (
            <circle
              key={item.id}
              cx={x * scale}
              cy={y * scale}
              r="5"
              className={isWithinRadius(item, radius) ? 'radius__dot' : 'radius__dot radius__dot--out'}
              style={{ '--dot-tint': `var(--${item.tint})` }}
            />
          )
        })}
        <circle r="7" className="radius__me" />
      </svg>

      <div className="radius__value" aria-live="polite">
        <p className="radius__figure">{formatRadius(radius)}</p>
        <p className="radius__meta">
          ≈ {formatWalk(radius)} · {estimateListings(radius).toLocaleString('en-GB')} listings
        </p>
      </div>

      <Slider
        id="radius"
        label="Search radius"
        hideLabel
        min={RADIUS_MIN}
        max={RADIUS_MAX}
        step={RADIUS_STEP}
        value={radius}
        onChange={setRadius}
        format={formatRadius}
      />

      <PageFooter>
        <Button onClick={save}>Save</Button>
      </PageFooter>
    </main>
  )
}
