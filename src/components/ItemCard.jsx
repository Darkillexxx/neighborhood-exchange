import { Link } from 'react-router-dom'
import ItemImage from './ItemImage.jsx'
import { formatDistance, formatPrice } from '../data/format.js'
import { statusLabel } from '../data/reservations.js'
import './ItemCard.css'

/**
 * White card of an item grid: picture on a disc, title, "€60 · 450 m".
 * A reserved or gone item says so instead of the distance.
 */
export default function ItemCard({ item, showDistance = true }) {
  const status = statusLabel(item)
  const meta = [formatPrice(item.price), status ?? (showDistance && formatDistance(item.distance))].filter(Boolean)

  return (
    <Link to={`/item/${item.id}`} className={item.status === 'gone' ? 'item-card item-card--gone' : 'item-card'}>
      <ItemImage item={item} className="item-card__image" />
      <span className="item-card__title">{item.title}</span>
      <span className="item-card__meta">{meta.join(' · ')}</span>
    </Link>
  )
}
