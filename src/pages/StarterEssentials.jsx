import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Disc from '../components/Disc.jsx'
import PageFooter from '../components/PageFooter.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import useStarterPlan from '../useStarterPlan.js'
import { illustrationUrl } from '../data/pictures.js'
import { toggleInList } from '../data/selection.js'
import { ESSENTIALS, countItems, typicalPrice } from '../data/starterPack.js'
import './Starter.css'

/** Starter Pack, step 2 of 3: "What does it need?" */
export default function StarterEssentials() {
  const navigate = useNavigate()
  const [plan, update] = useStarterPlan()
  const chosen = plan.answers.essentials

  const toggle = (id) => update({ answers: { ...plan.answers, essentials: toggleInList(chosen, id) } })

  const find = () => {
    update({ source: 'list' })
    navigate('/starter-pack/finding')
  }

  return (
    <main className="screen sub-screen starter">
      <ScreenHeader to="/starter-pack" right={<span>2 / 3</span>} />
      <ScreenTitle>What does it need?</ScreenTitle>

      <ul className="essentials">
        {ESSENTIALS.map((need) => {
          const on = chosen.includes(need.id)
          return (
            <li key={need.id}>
              <button type="button" className={on ? 'essential essential--on' : 'essential'} aria-pressed={on} onClick={() => toggle(need.id)}>
                <Disc tint={need.tint} src={illustrationUrl(need.illustration)} size={44} />
                <span className="essential__check" aria-hidden="true">
                  {on && '✓'}
                </span>
                <span className="essential__name">{need.label}.</span>
                <span className="essential__price">{typicalPrice(need)}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {/* No frame links to the guide: this mirrors its own "skip the tour" link */}
      <Link to="/guide" className="starter__guide">
        Or walk through your home room by room <span aria-hidden="true">→</span>
      </Link>

      <PageFooter>
        <Button onClick={find} disabled={chosen.length === 0}>
          {chosen.length ? `Find my pack · ${countItems(chosen.length)}` : 'Pick at least one thing'}
        </Button>
      </PageFooter>
    </main>
  )
}
