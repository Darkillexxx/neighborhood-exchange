import { useState } from 'react'
import Button from '../components/Button.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import useSettings from '../useSettings.js'
import { getHandovers, handoverTexts, pickupStats } from '../data/handovers.js'
import { loadPostedItems } from '../data/postedItems.js'
import { renderPoster } from '../data/poster.js'
import './ShareStory.css'

const FILE_NAME = 'kiez-story.png'

// Same dot cluster as the empty states, larger
const DOTS = [
  { x: 50, y: 50, r: 7, tint: 'blue' },
  { x: 28, y: 34, r: 5, tint: 'pink' },
  { x: 70, y: 28, r: 6, tint: 'yellow' },
  { x: 78, y: 60, r: 5, tint: 'sky' },
  { x: 34, y: 70, r: 6, tint: 'green' },
  { x: 58, y: 78, r: 4, tint: 'lilac' },
  { x: 18, y: 54, r: 3.5, tint: 'orange' },
]

function download(blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = FILE_NAME
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function ShareStory() {
  const [settings] = useSettings()
  const [status, setStatus] = useState('')
  const stats = pickupStats(getHandovers(loadPostedItems()))
  const texts = handoverTexts(stats)
  const kept = `≈ ${stats.weightKg} kg kept in use`
  const story = { neighbourhood: settings.neighbourhood, lines: texts.story, kept }

  const save = async () => {
    try {
      download(await renderPoster(story))
      setStatus('Image saved.')
    } catch {
      setStatus('Could not make the image.')
    }
  }

  // Web Share where the phone has it (with the image if it can share files), else save
  const share = async () => {
    if (!navigator.share) {
      await save()
      return
    }
    try {
      const file = new File([await renderPoster(story)], FILE_NAME, { type: 'image/png' })
      const data = { title: 'My kiez story', text: `${texts.story.join(' ')} ${kept}.` }
      await navigator.share(navigator.canShare?.({ files: [file] }) ? { ...data, files: [file] } : data)
    } catch (error) {
      if (error?.name !== 'AbortError') setStatus('Could not share. Try “Save image”.')
    }
  }

  return (
    <main className="screen sub-screen story">
      <ScreenHeader to="/you/handovers" icon="close" label="Close" right={<span>Your story</span>} />

      <figure className="story__poster" aria-label="Your story">
        <p className="story__brand">kiez</p>
        <p className="story__place">{settings.neighbourhood}</p>
        <svg className="story__dots" viewBox="0 0 100 100" aria-hidden="true">
          {DOTS.map((dot) => (
            <circle key={dot.tint + dot.x} cx={dot.x} cy={dot.y} r={dot.r} fill={`var(--${dot.tint})`} />
          ))}
        </svg>
        <p className="story__lines">
          {texts.story.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <p className="story__kept">{kept}</p>
        <p className="story__tagline">Second-hand, next door.</p>
      </figure>

      <div className="story__actions">
        <Button variant="on-colour" onClick={share}>
          Share to story
        </Button>
        <Button variant="secondary" className="story__save" onClick={save}>
          Save image
        </Button>
        <p className="story__status" role="status">
          {status}
        </p>
      </div>
    </main>
  )
}
