import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ChipGroup from '../components/ChipGroup.jsx'
import Disc from '../components/Disc.jsx'
import ListRow from '../components/ListRow.jsx'
import useSettings from '../useSettings.js'
import { filterItems, itemSeller, sortByDistance } from '../data/items.js'
import { QUICK_FILTERS } from '../data/categories.js'
import { formatDistance, formatPrice, formatWalk } from '../data/format.js'
import { getAllItems } from '../data/postedItems.js'
import { formatRadius, isWithinRadius, itemOffset, pinLabel } from '../data/map.js'
import { itemPictureUrl } from '../data/pictures.js'
import './Nearby.css'

// Map scale: screen pixels per metre (1 km ≈ 160 px)
const SCALE = 0.16
const WORLD = 8000 // drawn area around the user, in metres

// The drawing: a few named streets and the canal, in metres from the user
const STREETS = [
  { name: 'Sonnenallee', d: 'M -4000 900 L 4000 -1700', width: 46, label: { x: 1500, y: -820, angle: -18 } },
  { name: 'Karl-Marx-Str.', d: 'M -900 -4000 L 300 4000', width: 46, label: { x: -560, y: -1400, angle: 81 } },
  { name: 'Weserstraße', d: 'M -4000 -300 L 4000 -2400', width: 30, label: { x: -1500, y: 120, angle: -15 } },
  { name: '', d: 'M -4000 2200 L 4000 -500', width: 30 },
  { name: '', d: 'M 600 -4000 L 1900 4000', width: 30 },
  { name: '', d: 'M -2300 -4000 L -1200 4000', width: 30 },
  { name: '', d: 'M -4000 -1700 L 4000 -3800', width: 24 },
]
const CANAL = 'M -4000 -2600 C -2000 -2300 -800 -1900 400 -2300 S 2600 -3300 4000 -3000'

export default function Nearby() {
  const [settings] = useSettings()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'list' ? 'list' : 'map'
  const [category, setCategory] = useState('all')
  const [selectedId, setSelectedId] = useState(null)

  // The user's own posts sit right under their dot, so Nearby leaves them out
  const [nearbyItems] = useState(() => getAllItems().filter((item) => !item.mine))
  const items = sortByDistance(filterItems(nearbyItems, { category }).filter((item) => isWithinRadius(item, settings.radius)))
  const selected = items.find((item) => item.id === selectedId) ?? items[0]

  const setView = (next) => setParams(next === 'list' ? { view: 'list' } : {}, { replace: true })
  const count = `${items.length} ${items.length === 1 ? 'thing' : 'things'}`

  return (
    <main className={`nearby nearby--${view}`}>
      <div className="nearby__top">
        <div className="nearby__pill">
          <Link to="/search" className="nearby__where">
            <span className="visually-hidden">Search in </span>
            {settings.neighbourhood} · within {formatRadius(settings.radius)}
          </Link>
          <button type="button" className="nearby__switch" onClick={() => setView(view === 'map' ? 'list' : 'map')}>
            {view === 'map' ? 'List' : 'Map'}
          </button>
        </div>
        <ChipGroup label="Categories" options={QUICK_FILTERS} value={category} onChange={setCategory} variant="white" className="nearby__chips" />
      </div>

      {view === 'map' && (
        <section className="map" aria-label="Map of things near you">
          <svg
            className="map__drawing"
            viewBox={`${-WORLD / 2} ${-WORLD / 2} ${WORLD} ${WORLD}`}
            style={{ width: WORLD * SCALE, height: WORLD * SCALE }}
            aria-hidden="true"
          >
            <rect x={-WORLD / 2} y={-WORLD / 2} width={WORLD} height={WORLD} className="map__land" />
            <path d={CANAL} className="map__water" />
            {STREETS.map((street) => (
              <path key={street.d} d={street.d} className="map__street" style={{ strokeWidth: street.width }} />
            ))}
            {STREETS.filter((s) => s.name).map(({ name, label }) => (
              <text key={name} x={label.x} y={label.y} transform={`rotate(${label.angle} ${label.x} ${label.y})`} className="map__label">
                {name}
              </text>
            ))}
            <circle r={settings.radius} className="map__radius" />
          </svg>

          <span className="map__me" role="img" aria-label="You are here" />

          {items.map((item) => {
            const { x, y } = itemOffset(item)
            const isSelected = item.id === selected?.id
            return (
              <button
                key={item.id}
                type="button"
                className={isSelected ? 'map-pin map-pin--selected' : 'map-pin'}
                style={{ transform: `translate(${x * SCALE}px, ${y * SCALE}px)`, '--pin-tint': `var(--${item.tint})` }}
                onClick={() => setSelectedId(item.id)}
                aria-pressed={isSelected}
                aria-label={`${item.title}, ${formatPrice(item.price)}, ${formatDistance(item.distance)}`}
              >
                <span className="map-pin__dot" aria-hidden="true" />
                <span className="map-pin__label" aria-hidden="true">
                  {pinLabel(item) === 'FREE' ? 'Free' : pinLabel(item)}
                  {isSelected && ` · ${item.title}`}
                </span>
              </button>
            )
          })}
        </section>
      )}

      <section className="nearby__sheet" aria-labelledby="nearby-count">
        {view === 'map' && <span className="nearby__handle" aria-hidden="true" />}
        <div className="nearby__sheet-head">
          <h1 id="nearby-count" className="nearby__title">
            {count}
            <br />
            within a walk.
          </h1>
          <p className="nearby__sort">Sort: nearest</p>
        </div>

        {items.length === 0 && <p className="nearby__empty">Nothing here yet. Try another filter or a bigger radius in Settings.</p>}

        {view === 'map' && selected && (
          <Link to={`/item/${selected.id}`} className="nearby__card">
            <Disc tint={selected.tint} src={itemPictureUrl(selected)} size={52} />
            <span className="nearby__card-text">
              <span className="nearby__card-title">
                {selected.title} <span className="nearby__card-price">{formatPrice(selected.price)}</span>
              </span>
              <span className="nearby__card-meta">
                {formatDistance(selected.distance)} · {formatWalk(selected.distance)} · {itemSeller(selected)?.name}
              </span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}

        {view === 'list' && (
          <ul className="nearby__list">
            {items.map((item) => (
              <ListRow
                key={item.id}
                to={`/item/${item.id}`}
                leading={<Disc tint={item.tint} src={itemPictureUrl(item)} size={52} />}
                title={item.title}
                sub={`${formatDistance(item.distance)} · ${itemSeller(item)?.name}`}
                trailing={formatPrice(item.price)}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
