import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import ChipGroup from '../components/ChipGroup.jsx'
import ItemCard from '../components/ItemCard.jsx'
import NoResults from '../components/NoResults.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import useSettings from '../useSettings.js'
import { categoryFilters, getCategory } from '../data/categories.js'
import { formatTitle } from '../data/format.js'
import { filterItems, sortByDistance } from '../data/items.js'
import { isWithinRadius } from '../data/map.js'
import { getAllItems } from '../data/postedItems.js'
import './Category.css'

/** One category (/category/:id): filter chips and a grid of items, nearest first. */
export default function Category() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [settings] = useSettings()
  const [filter, setFilter] = useState('all')
  // "Widen" only widens this page; the radius in Settings stays as it is
  const [radius, setRadius] = useState(settings.radius)
  const category = getCategory(id)

  if (!category) return <Navigate to="/categories" replace />

  const filters = categoryFilters(id)
  const active = filters.find((option) => option.id === filter)
  const items = sortByDistance(
    filterItems(
      getAllItems().filter((item) => !item.mine),
      { category: id, free: filter === 'free', subcategory: filter === 'all' || filter === 'free' ? undefined : filter },
    ).filter((item) => isWithinRadius(item, radius)),
  )

  return (
    <main className="screen category">
      <ScreenHeader
        onBack={() => (location.key === 'default' ? navigate('/categories') : navigate(-1))}
        right={<span>{settings.neighbourhood}</span>}
      />
      <div>
        <ScreenTitle>{formatTitle(category.label)}</ScreenTitle>
        <p className="category__lead">{category.nearYou} near you · nearest first</p>
      </div>

      {filters.length > 0 && <ChipGroup label="Filter" options={filters} value={filter} onChange={setFilter} />}

      {items.length > 0 ? (
        <ul className="category__grid">
          {items.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <NoResults filter={filter === 'all' ? category.label : active.label} radius={radius} onWiden={setRadius} />
      )}
    </main>
  )
}
