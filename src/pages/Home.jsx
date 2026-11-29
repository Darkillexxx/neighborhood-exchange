import { useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../components/TopBar.jsx'
import SearchBar from '../components/SearchBar.jsx'
import ChipGroup from '../components/ChipGroup.jsx'
import ItemCard from '../components/ItemCard.jsx'
import useSaved from '../useSaved.js'
import { filterItems } from '../data/items.js'
import { QUICK_FILTERS } from '../data/categories.js'
import { getAllItems } from '../data/postedItems.js'
import './Home.css'

export default function Home() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const { isSaved, toggle } = useSaved()

  const [allItems] = useState(getAllItems) // the user's own posts first
  const items = filterItems(allItems, { query, category })

  return (
    <main className="screen home">
      <TopBar />
      <SearchBar value={query} onChange={setQuery} />
      <ChipGroup label="Categories" options={QUICK_FILTERS} value={category} onChange={setCategory} className="home__chips" />

      <div className="home__section-head">
        <h2>Fresh in your neighborhood</h2>
        <Link to="/nearby">See all</Link>
      </div>

      {items.length > 0 ? (
        <div className="home__grid">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} saved={isSaved(item.id)} onToggleSave={toggle} />
          ))}
        </div>
      ) : (
        <div className="home__empty">
          <p className="home__empty-title">Nothing found nearby</p>
          <p>Try another word or category.</p>
        </div>
      )}
    </main>
  )
}
