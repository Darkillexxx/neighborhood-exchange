import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Disc from '../components/Disc.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ListRow from '../components/ListRow.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import useSaved from '../useSaved.js'
import { itemSeller, sortByDistance } from '../data/items.js'
import { getAllItems } from '../data/postedItems.js'
import { savedBadge } from '../data/saved.js'
import { formatDistance, formatPrice } from '../data/format.js'
import { itemPictureUrl } from '../data/pictures.js'
import './Saved.css'

const BADGE_TONES = { reserved: 'yellow', drop: 'orange', gone: 'grey' }

export default function Saved() {
  const { saved } = useSaved()
  // Gone items stay at the bottom; the rest is nearest first
  const items = sortByDistance(getAllItems().filter((item) => !item.mine && saved.includes(item.id)))
  const ordered = [...items.filter((item) => item.status !== 'gone'), ...items.filter((item) => item.status === 'gone')]

  if (ordered.length === 0) {
    return (
      <main className="screen sub-screen saved">
        <ScreenHeader to="/you" />
        <EmptyState
          title={
            <>
              Nothing saved
              <br />
              yet.
            </>
          }
          text="Tap “Save” on anything nearby. We tell you when the price drops or it gets reserved."
          action={<Button to="/nearby">Browse nearby</Button>}
        />
      </main>
    )
  }

  return (
    <main className="screen sub-screen saved">
      <ScreenHeader to="/you" right={<span>{ordered.length} saved</span>} />
      <ScreenTitle>Saved.</ScreenTitle>
      <p className="sub-screen__lead">We tell you when a price drops.</p>

      <ul className="saved__list">
        {ordered.map((item) => {
          const badge = savedBadge(item)
          const gone = item.status === 'gone'
          return (
            <ListRow
              key={item.id}
              to={gone ? undefined : `/item/${item.id}`}
              dimmed={gone}
              leading={<Disc tint={item.tint} src={itemPictureUrl(item)} size={52} />}
              title={item.title}
              sub={
                <>
                  {formatDistance(item.distance)} · {itemSeller(item)?.name}
                  {badge && <Badge tone={BADGE_TONES[badge.kind]}>{badge.label}</Badge>}
                </>
              }
              trailing={formatPrice(item.price)}
            />
          )
        })}
      </ul>
    </main>
  )
}
