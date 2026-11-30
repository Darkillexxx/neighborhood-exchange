import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import Avatar from '../components/Avatar.jsx'
import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import ItemImage from '../components/ItemImage.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import useSaved from '../useSaved.js'
import { getCategory } from '../data/categories.js'
import { openChat } from '../data/chats.js'
import { formatCondition, formatDistance, formatPrice, formatTitle } from '../data/format.js'
import { itemSeller } from '../data/items.js'
import { getAllItems, removePostedItem } from '../data/postedItems.js'
import { canReserve, reserve, statusLabel } from '../data/reservations.js'
import { sellerMeta } from '../data/sale.js'
import './ItemDetails.css'

export default function ItemDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isSaved, toggle } = useSaved()
  const [notice, setNotice] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [pairAdded, setPairAdded] = useState(false)
  // Read on every render, so a reservation shows up without leaving the page
  const items = getAllItems()
  const item = items.find((i) => i.id === id)

  if (!item) {
    return (
      <main className="screen">
        <p>This item is no longer available.</p>
        <Link to="/">Back to Home</Link>
      </main>
    )
  }

  const seller = itemSeller(item)
  const status = statusLabel(item)
  const saved = isSaved(item.id)
  const pair = item.pairsWith ? items.find((other) => other.id === item.pairsWith) : null
  const others = item.mine ? 0 : items.filter((other) => other.sellerId === item.sellerId && other.id !== item.id).length
  const tags = [formatCondition(item.condition), ...(item.tags ?? [])].filter(Boolean)
  const meta = [
    getCategory(item.category)?.label,
    item.mine ? 'Your listing' : `${formatDistance(item.distance)} away`,
    item.postedAgo,
  ].filter(Boolean)

  const showNotice = (text) => {
    setNotice(text)
    setTimeout(() => setNotice(''), 2000)
  }

  // Back to where the user came from; a shared link has nowhere to go back to
  const back = () => (location.key === 'default' ? navigate('/') : navigate(-1))

  // "Message" and "Reserve" both lead to the chat with the seller about this item
  const openItemChat = () => navigate(`/chats/${openChat(item.sellerId, [item.id])}`)

  const reserveItem = () => {
    if (reserve([item.id])) openItemChat()
    else showNotice('Could not reserve. Try again.')
  }

  // After deleting, My listings shows the item's name with an Undo button
  const remove = () => {
    if (removePostedItem(item.id)) navigate('/you/listings', { replace: true, state: { deleted: item } })
    else showNotice('Could not delete the item')
  }

  return (
    <main className="details">
      <div className="details__top">
        <ScreenHeader
          onBack={back}
          right={
            !item.mine && (
              <button type="button" onClick={() => toggle(item.id)} aria-pressed={saved}>
                {saved ? 'Saved ✓' : 'Save'}
              </button>
            )
          }
        />
        <ItemImage item={item} iconSize={96} className="details__picture" />
      </div>

      <div className="details__body">
        <p className="details__meta">{meta.join(' · ')}</p>
        <div className="details__head">
          <h1 className="details__title">{formatTitle(item.title)}</h1>
          <p className="details__price">{formatPrice(item.price)}</p>
        </div>
        {status && <Badge tone={item.reservedBy === 'me' ? 'yellow' : 'grey'}>{status}</Badge>}

        {tags.length > 0 && (
          <ul className="details__tags">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}

        {item.description && <p className="details__description">{item.description}</p>}

        <div className="details__seller">
          <Avatar name={seller.name} tint={seller.tint} size={36} />
          <div className="details__seller-text">
            <p className="details__seller-name">{seller.name}</p>
            <p className="details__seller-meta">{sellerMeta(seller)}</p>
          </div>
          {others > 0 && (
            <Link to={`/seller/${item.sellerId}`} className="details__more">
              {others} more <span aria-hidden="true">→</span>
              <span className="visually-hidden"> from {seller.name}</span>
            </Link>
          )}
        </div>

        {pair && !item.mine && (
          <section className="details__pack">
            <div>
              <p className="details__pack-caption">Starter Pack</p>
              <p className="details__pack-text">
                Pairs with {pair.title}, {formatPrice(pair.price)}
              </p>
            </div>
            {/* "Add" has no target in the design yet: the choice only lives on this screen */}
            <button type="button" className="details__add" onClick={() => setPairAdded(!pairAdded)} aria-pressed={pairAdded}>
              {pairAdded ? '✓ Added' : '+ Add'}
              <span className="visually-hidden"> {pair.title}</span>
            </button>
          </section>
        )}

        {item.mine && !confirming && (
          <button type="button" className="details__delete" onClick={() => setConfirming(true)}>
            <Trash2 size={18} strokeWidth={2} aria-hidden="true" />
            Delete listing
          </button>
        )}

        <PageFooter>
          <div className="details__actions">
            {item.mine && confirming ? (
              <>
                <Button variant="secondary" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button className="details__confirm" onClick={remove}>
                  Delete this item
                </Button>
              </>
            ) : item.mine ? (
              <>
                <Button variant="secondary" onClick={() => navigate(`/edit/${item.id}`, { state: { from: 'item' } })}>
                  Edit
                </Button>
                <Button onClick={back}>Done</Button>
              </>
            ) : (
              <>
                <Button variant="secondary" onClick={openItemChat}>
                  Message
                </Button>
                {canReserve(item) ? (
                  <Button onClick={reserveItem}>Reserve · {formatPrice(item.price)}</Button>
                ) : (
                  <Button disabled>{status}</Button>
                )}
              </>
            )}
          </div>
        </PageFooter>
      </div>

      {notice && (
        <p className="toast" role="status">
          {notice}
        </p>
      )}
    </main>
  )
}
