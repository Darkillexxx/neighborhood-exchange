import { Link } from 'react-router-dom'
import BrandHeader from '../components/BrandHeader.jsx'
import Button from '../components/Button.jsx'
import Disc from '../components/Disc.jsx'
import DuskHero from '../components/DuskHero.jsx'
import ListRow from '../components/ListRow.jsx'
import useSettings from '../useSettings.js'
import { weekdayName } from '../data/calendar.js'
import { HOME_CATEGORY_IDS, getCategory } from '../data/categories.js'
import { formatTitle } from '../data/format.js'
import { illustrationUrl } from '../data/pictures.js'
import './Home.css'

/** The entry screen: the Starter Pack hero and a way into the categories. */
export default function Home() {
  const [settings] = useSettings()

  return (
    <main className="screen home">
      <BrandHeader
        right={
          <Link to="/settings/neighbourhood" aria-label={`Neighbourhood: ${settings.neighbourhood}. Change`}>
            {settings.neighbourhood}
            <span className="home__dot" aria-hidden="true" />
          </Link>
        }
      />

      <DuskHero variant="card" className="home__hero">
        <p className="home__caption">Starter Pack</p>
        <h1 className="dusk-hero__headline home__headline">
          <span>Moving in?</span>
          <span style={{ '--indent': '1.15em' }}>Be ready by</span>
          <span style={{ '--indent': '2.45em' }}>{weekdayName(settings.movedIn)}.</span>
        </h1>
        <Button variant="on-colour" size="small" to="/starter-pack" className="home__build">
          Build mine
        </Button>
      </DuskHero>

      <section aria-labelledby="home-browse">
        <div className="home__section-head">
          <h2 id="home-browse">Browse</h2>
          <Link to="/categories">
            See all <span aria-hidden="true">→</span>
            <span className="visually-hidden"> categories</span>
          </Link>
        </div>
        <ul className="home__categories">
          {HOME_CATEGORY_IDS.map(getCategory).map((category) => (
            <ListRow
              key={category.id}
              to={`/category/${category.id}`}
              leading={<Disc tint={category.tint} src={illustrationUrl(category.illustration)} />}
              title={formatTitle(category.label)}
              trailing={<span className="home__count">{category.nearYou} near you</span>}
            />
          ))}
        </ul>
      </section>
    </main>
  )
}
