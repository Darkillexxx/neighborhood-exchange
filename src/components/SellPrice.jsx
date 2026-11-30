import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import Button from './Button.jsx'
import PageFooter from './PageFooter.jsx'
import ScreenHeader from './ScreenHeader.jsx'
import ScreenTitle from './ScreenTitle.jsx'
import SegmentedControl from './SegmentedControl.jsx'
import Switch from './Switch.jsx'
import TextField from './TextField.jsx'
import { PICKUP_MAX, priceHint, stepPrice } from '../data/listing.js'
import { isoDay, longDay } from '../data/calendar.js'
import './SellPrice.css'

const MODES = [
  { id: 'sale', label: 'Sell' },
  { id: 'free', label: 'Give away free' },
]

/** Step 2 of the Sell flow: price, pickup area, last day and Starter Packs. */
export default function SellPrice({ draft, errors, update, items, editing, onBack, onPost }) {
  const [today] = useState(() => isoDay(new Date()))
  const hint = priceHint(items, draft.category)
  const free = draft.mode === 'free'

  return (
    <>
      <ScreenHeader onBack={onBack} right={<span aria-label="Step 2 of 2">2 / 2</span>} />
      <ScreenTitle>Name your price.</ScreenTitle>

      <SegmentedControl name="sell-mode" label="Sell or give away" options={MODES} value={draft.mode} onChange={(mode) => update({ mode })} />

      {!free && (
        <div className="sell-price__stepper">
          <button
            type="button"
            className="sell-price__step"
            onClick={() => update({ price: stepPrice(draft.price, -1) })}
            aria-label="One euro less"
          >
            <Minus size={22} aria-hidden="true" />
          </button>
          <label className="sell-price__amount">
            <span className="visually-hidden">Price in euros</span>
            <span aria-hidden="true">€</span>
            <input
              id="sell-price"
              inputMode="numeric"
              value={draft.price}
              placeholder="0"
              // as wide as the digits, so the € sign stays next to them
              style={{ width: `${Math.max(1, draft.price.length) * 0.62}em` }}
              onChange={(e) => update({ price: e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 5) })}
              aria-invalid={errors.price ? true : undefined}
              aria-describedby="sell-price-note"
            />
          </label>
          <button
            type="button"
            className="sell-price__step"
            onClick={() => update({ price: stepPrice(draft.price, 1) })}
            aria-label="One euro more"
          >
            <Plus size={22} aria-hidden="true" />
          </button>
        </div>
      )}
      {!free && (
        <p id="sell-price-note" className={errors.price ? 'sell-price__note sell-price__note--error' : 'sell-price__note'}>
          {errors.price ?? hint}
        </p>
      )}

      <TextField
        id="sell-pickupArea"
        label="Pickup area"
        value={draft.pickupArea}
        maxLength={PICKUP_MAX}
        onChange={(e) => update({ pickupArea: e.target.value })}
        error={errors.pickupArea}
        hint="Exact address is shared only after someone reserves."
      />

      <TextField
        id="sell-availableUntil"
        label="Available until"
        type="date"
        min={today}
        value={draft.availableUntil}
        onChange={(e) => update({ availableUntil: e.target.value })}
        error={errors.availableUntil}
        hint={draft.availableUntil ? longDay(draft.availableUntil) : undefined}
      />

      <div className="sell-price__packs">
        <Switch
          id="sell-packs"
          label={
            <span className="sell-price__packs-text">
              <span className="sell-price__packs-title">Offer in Starter Packs</span>
              <span className="sell-price__packs-sub">Lets newcomers reserve it with other items.</span>
            </span>
          }
          checked={draft.inStarterPacks}
          onChange={(inStarterPacks) => update({ inStarterPacks })}
        />
      </div>

      <PageFooter>
        <Button onClick={onPost}>{editing ? 'Save changes' : 'Post item'}</Button>
      </PageFooter>
    </>
  )
}
