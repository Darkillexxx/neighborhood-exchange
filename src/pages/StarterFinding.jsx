import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader.jsx'
import useStarterPlan from '../useStarterPlan.js'
import { estimateListings, formatRadius } from '../data/map.js'
import { getAllItems } from '../data/postedItems.js'
import { guideNeeds, loadGuide } from '../data/rooms.js'
import { buildPack, essentialsByIds, storePack } from '../data/starterPack.js'
import './Starter.css'

const STEP_MS = 450

// Neighbours around the user's dot: where each sits and how late it starts to pulse
const DOTS = [
  { x: 172, y: 68, tint: 'sky' },
  { x: 152, y: 84, tint: 'green' },
  { x: 150, y: 116, tint: 'yellow' },
  { x: 128, y: 124, tint: 'sky' },
  { x: 272, y: 82, tint: 'pink' },
  { x: 275, y: 119, tint: 'pink' },
  { x: 255, y: 146, tint: 'green' },
  { x: 22, y: 146, tint: 'sky' },
  { x: 24, y: 165, tint: 'lilac' },
  { x: 122, y: 170, tint: 'lilac' },
  { x: 96, y: 206, tint: 'yellow' },
  { x: 126, y: 202, tint: 'lilac' },
  { x: 362, y: 246, tint: 'orange' },
  { x: 218, y: 258, tint: 'green' },
  { x: 293, y: 294, tint: 'pink' },
  { x: 301, y: 316, tint: 'orange' },
  { x: 232, y: 310, tint: 'sky' },
  { x: 250, y: 346, tint: 'yellow' },
  { x: 160, y: 335, tint: 'orange' },
  { x: 158, y: 360, tint: 'yellow' },
  { x: 182, y: 361, tint: 'lilac' },
]
const ME = { x: 196, y: 200 }

/** "Asking your neighbours…": ticks off every need, then shows the pack. */
export default function StarterFinding() {
  const navigate = useNavigate()
  const [plan, update, settings] = useStarterPlan()
  // What to look for: the ticked essentials, or what the room-by-room guide collected
  const [needs] = useState(() => (plan.source === 'guide' ? guideNeeds(loadGuide()) : essentialsByIds(plan.answers.essentials)))
  const [asked, setAsked] = useState(0)
  const done = asked >= needs.length

  // One timer per render: each tick changes `asked`, which renders and arms the next one
  useEffect(() => {
    if (needs.length === 0) return undefined
    const timer = setTimeout(() => {
      if (!done) {
        setAsked(asked + 1)
        return
      }
      // Everything is asked: match, store the pack and show it. `replace`, so Back skips this screen.
      const lines = buildPack(getAllItems(), needs, { budget: plan.answers.budget, radius: settings.radius })
      update({ pack: storePack(lines), reserved: false, van: null })
      navigate('/starter-pack/pack', { replace: true })
    }, STEP_MS)
    return () => clearTimeout(timer)
  })

  if (needs.length === 0) return <Navigate to={plan.source === 'guide' ? '/guide/summary' : '/starter-pack/essentials'} replace />

  return (
    <main className="screen finding">
      <BrandHeader right={<span>Starter Pack</span>} />

      <svg className="finding__map" viewBox="0 0 393 400" aria-hidden="true">
        <circle cx={ME.x} cy={ME.y} r="34" className="finding__ring" />
        <circle cx={ME.x} cy={ME.y} r="60" className="finding__ring" />
        {/* a dashed line to one more neighbour for every need that is asked */}
        {DOTS.slice(0, asked).map((dot) => (
          <line key={`${dot.x}-${dot.y}`} x1={ME.x} y1={ME.y} x2={dot.x} y2={dot.y} className="finding__line" />
        ))}
        {DOTS.map((dot, index) => (
          <circle
            key={`${dot.x}-${dot.y}`}
            cx={dot.x}
            cy={dot.y}
            r="9"
            fill={`var(--${dot.tint})`}
            className="finding__dot"
            style={{ animationDelay: `${(index % 7) * 0.18}s` }}
          />
        ))}
        <circle cx={ME.x} cy={ME.y} r="14" className="finding__me" />
      </svg>

      <h1 className="finding__title">Asking your neighbours…</h1>
      <p className="finding__text">
        Checking {estimateListings(settings.radius)} listings within {formatRadius(settings.radius)}
      </p>

      <div
        className="finding__bar"
        role="progressbar"
        aria-label="Asking your neighbours"
        aria-valuemin={0}
        aria-valuemax={needs.length}
        aria-valuenow={asked}
        style={{ '--progress': asked / needs.length }}
      />
      <ul className="finding__needs">
        {needs.map((need, index) => (
          <li key={need.id} className={index < asked ? 'finding__need finding__need--asked' : 'finding__need'}>
            {need.label} <span aria-hidden="true">{index < asked ? '✓' : '…'}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
