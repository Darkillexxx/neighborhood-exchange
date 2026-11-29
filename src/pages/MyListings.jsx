import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import HandedOverSheet from '../components/HandedOverSheet.jsx'
import HighlightCard from '../components/HighlightCard.jsx'
import ItemImage from '../components/ItemImage.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import SegmentedControl from '../components/SegmentedControl.jsx'
import { formatPrice } from '../data/format.js'
import {
  LISTING_TABS,
  addPostedItem,
  countByTab,
  listingStats,
  loadPostedItems,
  markHandedOver,
  updatePostedItem,
} from '../data/postedItems.js'
import './MyListings.css'

const EMPTY = {
  live: 'Nothing live right now.',
  reserved: 'Nothing reserved yet. When a neighbour reserves one of your things, it shows up here.',
  'handed-over': 'Nothing handed over yet. Tap “Sold” on a listing once it has been picked up.',
}

export default function MyListings() {
  const navigate = useNavigate()
  const location = useLocation()
  const [items, setItems] = useState(loadPostedItems)
  const [tab, setTab] = useState('live')
  const [selling, setSelling] = useState(null)
  const [notice, setNotice] = useState('')
  // set when a listing was just deleted on its item page, for "Undo"
  const [deleted, setDeleted] = useState(() => location.state?.deleted ?? null)

  // Forget the deleted item in the history, so Back does not offer Undo again
  useEffect(() => {
    if (location.state?.deleted) navigate('.', { replace: true, state: null })
  }, [location.state, navigate])

  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => setDeleted(null), 5000)
    return () => clearTimeout(timer)
  }, [deleted])

  const counts = countByTab(items)
  const status = LISTING_TABS.find((t) => t.id === tab).status
  const shown = items.filter((item) => item.status === status)
  const options = LISTING_TABS.map((t) => ({ id: t.id, label: `${t.label} · ${counts[t.id]}` }))

  const handOver = (to) => {
    if (!updatePostedItem(markHandedOver(selling, to))) {
      setNotice('Could not save. Try again.')
      return
    }
    setItems(loadPostedItems())
    setSelling(null)
    setTab('handed-over')
  }

  const undo = () => {
    if (addPostedItem(deleted)) setItems(loadPostedItems())
    setDeleted(null)
  }

  return (
    <main className="screen sub-screen listings">
      <ScreenHeader to="/you" right={<span>{counts.live} live</span>} />
      <ScreenTitle>My listings.</ScreenTitle>

      <SegmentedControl name="listing-tab" label="Show listings" options={options} value={tab} onChange={setTab} />

      {shown.length === 0 ? (
        <p className="listings__empty">{EMPTY[tab]}</p>
      ) : (
        <ul className="listings__list">
          {shown.map((item) => {
            const stats = listingStats(item)
            return (
              <li key={item.id} className="listing-card">
                <div className="listing-card__top">
                  <ItemImage item={item} iconSize={28} className="listing-card__picture" />
                  <div className="listing-card__text">
                    <p className="listing-card__title">{item.title}</p>
                    <p className="listing-card__price">{formatPrice(item.price)}</p>
                    <p className="listing-card__stats">
                      {item.status === 'gone'
                        ? `Handed over · ${item.handedOverTo?.name ?? 'Not through kiez'}`
                        : `${stats.views} views · ${stats.saves} saves · ${stats.chats} ${stats.chats === 1 ? 'chat' : 'chats'}`}
                    </p>
                    {item.inStarterPacks && item.status !== 'gone' && <Badge tone="green">In Starter Packs</Badge>}
                  </div>
                </div>
                {item.status !== 'gone' && (
                  <div className="listing-card__actions">
                    <Button variant="secondary" size="small" to={`/edit/${item.id}`}>
                      Edit<span className="visually-hidden"> {item.title}</span>
                    </Button>
                    <Button size="small" onClick={() => setSelling(item)}>
                      Sold<span className="visually-hidden">: {item.title}</span>
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <HighlightCard caption="Moving out soon?">
        <p className="listings__promo-title">
          Add the rest
          <br />
          of your flat.
        </p>
        <p className="listings__promo-text">Newcomers nearby are looking for beds, desks and kitchen things.</p>
        <Button size="small" to="/post">
          Add more items
        </Button>
      </HighlightCard>

      <HandedOverSheet item={selling} onClose={() => setSelling(null)} onConfirm={handOver} />

      {(deleted || notice) && (
        <div className="toast" role="status">
          {deleted ? (
            <>
              Listing deleted{' '}
              <button type="button" className="listings__undo" onClick={undo}>
                Undo
              </button>
            </>
          ) : (
            notice
          )}
        </div>
      )}
    </main>
  )
}
