import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import Chip from '../components/Chip.jsx'
import Disc from '../components/Disc.jsx'
import ListRow from '../components/ListRow.jsx'
import NoResults from '../components/NoResults.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import useSettings from '../useSettings.js'
import { itemSeller } from '../data/items.js'
import { formatDistance, formatPrice } from '../data/format.js'
import { formatRadius } from '../data/map.js'
import { itemPictureUrl } from '../data/pictures.js'
import { getAllItems } from '../data/postedItems.js'
import { addRecent, loadRecent, saveRecent, searchItems } from '../data/search.js'
import './Search.css'

/** Search by title within the user's radius. Opened from the pill on Nearby. */
export default function Search() {
  const navigate = useNavigate()
  const location = useLocation()
  const [settings] = useSettings()
  // The text lives in the URL (?q=lamp), so Back from an item returns to the results
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  // "Widen" only widens this search; the radius in Settings stays as it is
  const [radius, setRadius] = useState(settings.radius)
  const [recent, setRecent] = useState(loadRecent)
  const [items] = useState(() => getAllItems().filter((item) => !item.mine))

  const results = searchItems(items, { query, radius })
  const searching = query.trim() !== ''

  const setQuery = (text) => setParams(text ? { q: text } : {}, { replace: true })

  // A search is remembered when the user submits it or opens a result, not on every key
  const remember = () => {
    const next = addRecent(recent, query)
    setRecent(next)
    saveRecent(next)
  }

  const cancel = () => (location.key === 'default' ? navigate('/nearby') : navigate(-1))

  return (
    <main className="screen search">
      <form
        className="search__bar"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          remember()
        }}
      >
        <label className="search__field">
          <SearchIcon size={14} strokeWidth={1.75} aria-hidden="true" />
          <span className="visually-hidden">Search things near you</span>
          <input
            type="search"
            className="search__input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            enterKeyHint="search"
            autoComplete="off"
            autoFocus
          />
        </label>
        <button type="button" className="search__cancel" onClick={cancel}>
          Cancel
        </button>
      </form>

      {recent.length > 0 && (
        <section className="search__section" aria-labelledby="search-recent">
          <SectionLabel>
            <span id="search-recent">Recent</span>
          </SectionLabel>
          <div className="search__recent">
            {recent.map((text) => (
              <Chip key={text} onClick={() => setQuery(text)} aria-pressed={undefined}>
                {text}
              </Chip>
            ))}
          </div>
        </section>
      )}

      {searching && results.length > 0 && (
        <section className="search__section" aria-labelledby="search-count">
          <SectionLabel>
            <span id="search-count" role="status">
              {results.length} {results.length === 1 ? 'result' : 'results'} within {formatRadius(radius)}
            </span>
          </SectionLabel>
          {/* a tap on any result counts as "this search was useful" */}
          <ul className="search__results" onClick={remember}>
            {results.map((item) => (
              <ListRow
                key={item.id}
                to={`/item/${item.id}`}
                leading={<Disc tint={item.tint} src={itemPictureUrl(item)} size={60} />}
                title={item.title}
                sub={`${formatDistance(item.distance)} · ${itemSeller(item)?.name}`}
                trailing={formatPrice(item.price)}
              />
            ))}
          </ul>
        </section>
      )}

      {searching && results.length === 0 && <NoResults query={query} radius={radius} onWiden={setRadius} />}
    </main>
  )
}
