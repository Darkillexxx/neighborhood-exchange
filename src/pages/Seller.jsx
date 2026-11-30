import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import Button from '../components/Button.jsx'
import ItemCard from '../components/ItemCard.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import { openChat } from '../data/chats.js'
import { sortByDistance } from '../data/items.js'
import { getAllItems } from '../data/postedItems.js'
import { reserve } from '../data/reservations.js'
import { loadFollowing, saleTexts, saveFollowing, sellerPlace, takeAll, takeAllLabel } from '../data/sale.js'
import { toggleInList } from '../data/selection.js'
import { getSeller } from '../data/sellers.js'
import './Seller.css'

const DOTS = [1, 2, 3, 4, 5]

/** A neighbour's page: their moving-out sale and everything they offer. */
export default function Seller() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const seller = getSeller(id)
  const [following, setFollowing] = useState(loadFollowing)
  const [failed, setFailed] = useState(false)

  if (!seller) return <Navigate to="/" replace />

  const items = sortByDistance(getAllItems().filter((item) => item.sellerId === id))
  const offer = takeAll(items)
  const sale = saleTexts(seller)
  const isFollowing = following.includes(id)
  const rating = Math.round(seller.rating)

  // "Follow" has no screen behind it yet: the choice is only stored
  const toggleFollow = () => {
    const next = toggleInList(following, id)
    setFollowing(next)
    saveFollowing(next)
  }

  const takeEverything = () => {
    if (reserve(offer.ids)) navigate(`/chats/${openChat(id, offer.ids)}`)
    else setFailed(true)
  }

  return (
    <main className="screen sub-screen seller">
      <ScreenHeader
        onBack={() => (location.key === 'default' ? navigate('/') : navigate(-1))}
        right={
          <button type="button" onClick={toggleFollow} aria-pressed={isFollowing}>
            {isFollowing ? 'Following ✓' : 'Follow'}
          </button>
        }
      />

      <section className="seller__sale">
        <p className="seller__caption">{sale.caption}</p>
        <h1 className="seller__title">{sale.title}</h1>
        <p className="seller__text">{sale.text}</p>
      </section>

      <div className="seller__who">
        <Avatar name={seller.name} tint={seller.tint} />
        <div className="seller__info">
          <p className="seller__name">{seller.name}</p>
          <p className="seller__meta">{sellerPlace(seller)}</p>
        </div>
        <span className="seller__rating" role="img" aria-label={`Rated ${seller.rating} of 5`}>
          {DOTS.map((n) => (
            <span key={n} className={n <= rating ? 'seller__dot seller__dot--on' : 'seller__dot'} />
          ))}
        </span>
      </div>

      <ul className="seller__grid">
        {items.map((item) => (
          <li key={item.id}>
            <ItemCard item={item} showDistance={false} />
          </li>
        ))}
      </ul>

      <PageFooter>
        {failed && (
          <p className="seller__failed" role="alert">
            Could not reserve. Try again.
          </p>
        )}
        <Button onClick={takeEverything} disabled={offer.count === 0}>
          {takeAllLabel(offer)}
        </Button>
      </PageFooter>
    </main>
  )
}
