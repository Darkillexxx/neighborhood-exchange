import { Link } from 'react-router-dom'
import Button from './Button.jsx'
import Disc from './Disc.jsx'
import EmptyState from './EmptyState.jsx'
import PageFooter from './PageFooter.jsx'
import { formatPrice } from '../data/format.js'
import { formatRadius } from '../data/map.js'
import { itemPictureUrl } from '../data/pictures.js'
import './SellLive.css'

/** "Your lamp is live." after posting, with the new listing and what to do next. */
export default function SellLive({ item, radius, onAnother, onDone }) {
  const where = `Visible to neighbours within ${formatRadius(radius)}`
  return (
    <>
      <EmptyState
        title={
          <>
            Your {item.title.toLowerCase()}
            <br />
            is live.
          </>
        }
        text={item.inStarterPacks ? `${where} and offered in Starter Packs.` : `${where}.`}
      >
        <div className="sell-live__card">
          <Disc tint={item.tint} src={itemPictureUrl(item)} size={52} />
          <div className="sell-live__text">
            <p className="sell-live__title">{item.title}</p>
            <p className="sell-live__price">{formatPrice(item.price)}</p>
          </div>
          {/* replace: closing the edit form then leaves the Sell flow instead of showing an empty form */}
          <Link to={`/edit/${item.id}`} replace className="sell-live__edit">
            Edit
          </Link>
        </div>
      </EmptyState>
      <PageFooter>
        <Button variant="secondary" onClick={onAnother}>
          Post another
        </Button>
        <Button onClick={onDone}>Done</Button>
      </PageFooter>
    </>
  )
}
