import { Camera, X } from 'lucide-react'
import Button from './Button.jsx'
import ChipGroup from './ChipGroup.jsx'
import PageFooter from './PageFooter.jsx'
import ScreenHeader from './ScreenHeader.jsx'
import ScreenTitle from './ScreenTitle.jsx'
import SectionLabel from './SectionLabel.jsx'
import TextField from './TextField.jsx'
import { CONDITIONS, MAX_PHOTOS, POST_CATEGORIES, TITLE_MAX } from '../data/listing.js'
import './SellWhat.css'

const CONDITION_OPTIONS = CONDITIONS.map((c) => ({ id: c, label: c }))

/** Step 1 of the Sell flow: photos, what it is, category and condition. */
export default function SellWhat({ draft, errors, update, addPhotos, addingPhotos, onClose, onContinue }) {
  const full = draft.photos.length >= MAX_PHOTOS

  return (
    <>
      <ScreenHeader icon="close" label="Close" onBack={onClose} right={<span aria-label="Step 1 of 2">1 / 2</span>} />
      <ScreenTitle>What are you passing on?</ScreenTitle>

      <div className="sell-what__photos">
        {draft.photos.map((photo, index) => (
          <div key={photo.slice(-24) + index} className="sell-what__photo">
            <img src={photo} alt={`Photo ${index + 1}${index === 0 ? ', cover' : ''}`} />
            <button
              type="button"
              className="sell-what__remove"
              onClick={() => update({ photos: draft.photos.filter((_, i) => i !== index) })}
              aria-label={`Remove photo ${index + 1}`}
            >
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
        ))}
        {!full && (
          <label className="sell-what__add">
            <Camera size={22} strokeWidth={1.6} aria-hidden="true" />
            <span>{addingPhotos ? 'Adding…' : 'Add photos'}</span>
            <input
              id="sell-photos"
              type="file"
              accept="image/*"
              multiple
              className="visually-hidden"
              onChange={(e) => {
                addPhotos(e.target.files)
                e.target.value = ''
              }}
            />
          </label>
        )}
      </div>
      <p className="sell-what__hint">{errors.photos ?? 'Daylight photos get picked up faster.'}</p>

      <TextField
        id="sell-title"
        label="What is it"
        placeholder="e.g. Table lamp"
        value={draft.title}
        maxLength={TITLE_MAX}
        onChange={(e) => update({ title: e.target.value })}
        error={errors.title}
      />

      <section className="sell-what__group">
        <SectionLabel>Category</SectionLabel>
        <ChipGroup label="Category" options={POST_CATEGORIES} value={draft.category} onChange={(category) => update({ category })} wrap />
      </section>

      <section className="sell-what__group">
        <SectionLabel>Condition</SectionLabel>
        <ChipGroup label="Condition" options={CONDITION_OPTIONS} value={draft.condition} onChange={(condition) => update({ condition })} wrap />
      </section>

      <PageFooter>
        <Button onClick={onContinue}>Continue</Button>
      </PageFooter>
    </>
  )
}
