import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import ScreenHeader from '../components/ScreenHeader.jsx'
import SellWhat from '../components/SellWhat.jsx'
import SellPrice from '../components/SellPrice.jsx'
import SellLive from '../components/SellLive.jsx'
import useBack from '../useBack.js'
import useSettings from '../useSettings.js'
import {
  MAX_PHOTOS,
  applyDraft,
  createListing,
  draftFromItem,
  emptyDraft,
  validatePrice,
  validateWhat,
} from '../data/listing.js'
import {
  addPostedItem,
  clearDraft,
  getAllItems,
  loadDraft,
  loadPostedItems,
  saveDraft,
  updatePostedItem,
} from '../data/postedItems.js'
import { fileToPhoto } from '../data/photos.js'
import './Sell.css'

const STORAGE_FULL = 'Could not save: the photos take too much space. Try fewer photos.'

/**
 * The Sell flow: step 1 "What are you passing on?", step 2 "Name your price.",
 * then the "is live" confirmation. /edit/:id runs the same two steps on an
 * existing listing.
 */
export default function Sell() {
  const { id } = useParams()
  // the key starts the flow over when "Edit" on the live screen changes the address
  return <SellFlow key={id ?? 'new'} editId={id} />
}

function SellFlow({ editId }) {
  const navigate = useNavigate()
  const location = useLocation()
  const close = useBack('/')
  const [settings] = useSettings()
  const editing = editId ? loadPostedItems().find((item) => item.id === editId) : null

  const [draft, setDraft] = useState(() => (editing ? draftFromItem(editing) : { ...emptyDraft(), ...loadDraft() }))
  const [step, setStep] = useState(1)
  const [tried, setTried] = useState({ 1: false, 2: false })
  const [notice, setNotice] = useState('')
  const [addingPhotos, setAddingPhotos] = useState(false)
  const [posted, setPosted] = useState(null)
  const top = useRef(null)

  // An unfinished new listing survives a reload; edits are only kept on "Save"
  useEffect(() => {
    if (!editing && !posted) saveDraft(draft)
  }, [draft, editing, posted])

  useEffect(() => {
    window.scrollTo(0, 0)
    top.current?.focus()
  }, [step])

  if (editId && !editing) {
    return (
      <main className="screen sub-screen">
        <ScreenHeader to="/you/listings" label="My listings" />
        <p>This listing does not exist any more.</p>
      </main>
    )
  }

  const update = (changes) => setDraft((prev) => ({ ...prev, ...changes }))
  const errors = { 1: validateWhat(draft), 2: validatePrice(draft) }

  const addPhotos = async (files) => {
    const room = MAX_PHOTOS - draft.photos.length
    const picked = Array.from(files).slice(0, room)
    if (picked.length === 0) return
    setAddingPhotos(true)
    try {
      const photos = await Promise.all(picked.map(fileToPhoto))
      setDraft((prev) => ({ ...prev, photos: [...prev.photos, ...photos] }))
      setNotice(files.length > room ? `Only ${MAX_PHOTOS} photos fit, the rest were skipped.` : '')
    } catch {
      setNotice('One of the photos could not be read.')
    } finally {
      setAddingPhotos(false)
    }
  }

  const goOn = () => {
    setTried((prev) => ({ ...prev, 1: true }))
    if (Object.keys(errors[1]).length) {
      document.getElementById(errors[1].title ? 'sell-title' : 'sell-photos')?.focus()
      return
    }
    setNotice('')
    setStep(2)
  }

  const post = () => {
    setTried((prev) => ({ ...prev, 2: true }))
    const first = ['price', 'pickupArea', 'availableUntil'].find((field) => errors[2][field])
    if (first) {
      document.getElementById(`sell-${first}`)?.focus()
      return
    }
    if (editing) {
      if (!updatePostedItem(applyDraft(editing, draft))) {
        setNotice(STORAGE_FULL)
        return
      }
      // opened from the item page: back to it; from anywhere else the list shows the result
      if (location.state?.from === 'item') navigate(-1)
      else navigate('/you/listings', { replace: true })
      return
    }
    const item = createListing(draft)
    if (!addPostedItem(item)) {
      setNotice(STORAGE_FULL)
      return
    }
    clearDraft()
    setPosted(item)
    setStep('live')
  }

  const postAnother = () => {
    setDraft(emptyDraft())
    setTried({ 1: false, 2: false })
    setPosted(null)
    setStep(1)
  }

  return (
    <main className="screen sub-screen sell" ref={top} tabIndex={-1} aria-label="Sell">
      {step === 1 && (
        <SellWhat
          draft={draft}
          errors={tried[1] ? errors[1] : {}}
          update={update}
          addPhotos={addPhotos}
          addingPhotos={addingPhotos}
          onClose={close}
          onContinue={goOn}
        />
      )}
      {step === 2 && (
        <SellPrice
          draft={draft}
          errors={tried[2] ? errors[2] : {}}
          update={update}
          items={getAllItems()}
          editing={Boolean(editing)}
          onBack={() => setStep(1)}
          onPost={post}
        />
      )}
      {step === 'live' && posted && (
        <SellLive item={posted} radius={settings.radius} onAnother={postAnother} onDone={() => navigate('/you/listings', { replace: true })} />
      )}
      {notice && (
        <p className="sell__notice" role="alert">
          {notice}
        </p>
      )}
    </main>
  )
}
