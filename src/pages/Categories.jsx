import { Link } from 'react-router-dom'
import Disc from '../components/Disc.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import { CATEGORIES, totalNearYou } from '../data/categories.js'
import { illustrationUrl } from '../data/pictures.js'
import './Categories.css'

/** All 12 categories as a grid of cards. Each opens its category page. */
export default function Categories() {
  return (
    <main className="screen categories">
      <ScreenHeader to="/" label="Home" right={<span>{totalNearYou().toLocaleString('en-GB')} near you</span>} />
      <ScreenTitle>All categories.</ScreenTitle>

      <ul className="categories__grid">
        {CATEGORIES.map((category) => (
          <li key={category.id}>
            <Link to={`/category/${category.id}`} className="categories__card">
              <Disc tint={category.tint} src={illustrationUrl(category.illustration)} size={64} />
              <span className="categories__name">{category.label}</span>
              <span className="categories__count">{category.nearYou} near you</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
