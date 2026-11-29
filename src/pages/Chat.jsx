import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import Button from '../components/Button.jsx'
import Disc from '../components/Disc.jsx'
import PickTimeSheet from '../components/PickTimeSheet.jsx'
import ScreenHeader from '../components/ScreenHeader.jsx'
import TextField from '../components/TextField.jsx'
import { addDays, isoDay } from '../data/calendar.js'
import {
  PICK_TIMES,
  acceptProposal,
  addMessage,
  chatBanner,
  chatPerson,
  latestProposal,
  loadChats,
  markRead,
  messagesByDay,
  proposalLabel,
  proposalView,
  proposeTime,
  saveChats,
} from '../data/chats.js'
import { formatPrice } from '../data/format.js'
import { itemPictureUrl } from '../data/pictures.js'
import { getAllItems } from '../data/postedItems.js'
import './Chat.css'

/** A pickup proposal inside the thread, with the buttons its state allows. */
function Proposal({ chat, proposal, name, onAccept, onChange }) {
  const { caption, state } = proposalView(chat, proposal, name)
  const change = (
    <Button size="small" variant="secondary" onClick={onChange}>
      Change
    </Button>
  )

  return (
    <li className="proposal">
      <p className="proposal__caption">{caption}</p>
      <p className="proposal__when">{proposalLabel(proposal)}</p>
      {proposal.place && <p className="proposal__place">{proposal.place}</p>}
      {state === 'accepted' && <p className="proposal__state">✓ Accepted by both</p>}
      {state === 'replaced' && <p className="proposal__state">Replaced by a new time</p>}
      {state === 'open' && (
        <div className="proposal__actions">
          <Button size="small" onClick={onAccept}>
            Accept
          </Button>
          {change}
        </div>
      )}
      {state === 'waiting' && (
        <div className="proposal__actions">
          <p className="proposal__state">Waiting for {name}</p>
          {change}
        </div>
      )}
    </li>
  )
}

/** One conversation (/chats/:id): messages, pickup proposals and the composer. */
export default function Chat() {
  const { id } = useParams()
  const [now] = useState(() => new Date())
  // Opening a chat clears its unread dot
  const [chats, setChats] = useState(() => {
    const loaded = loadChats(now)
    const read = markRead(loaded, id)
    if (read !== loaded) saveChats(read)
    return read
  })
  const [items] = useState(getAllItems)
  const [text, setText] = useState('')
  const [picking, setPicking] = useState(false)

  const chat = chats.find((c) => c.id === id)
  const count = chat?.messages.length ?? 0

  // Show the newest message: on opening and after each new one.
  // One frame later, because App.jsx scrolls every new screen to the top first.
  useEffect(() => {
    const frame = requestAnimationFrame(() => window.scrollTo(0, document.documentElement.scrollHeight))
    return () => cancelAnimationFrame(frame)
  }, [count])

  if (!chat) return <Navigate to="/chats" replace />

  const person = chatPerson(chat, items)
  const banner = chatBanner(chat, items)
  const proposal = latestProposal(chat)
  const bannerContent = (
    <>
      <Disc tint="surface" src={banner.picture && itemPictureUrl(banner.picture)} size={44} />
      <span className="chat__banner-text">
        <span className="chat__banner-title">
          {banner.title} · {formatPrice(banner.price)}
        </span>
        <span className="chat__banner-status">{banner.status}</span>
      </span>
    </>
  )

  const update = (next) => {
    setChats(next)
    saveChats(next)
  }

  const send = (event) => {
    event.preventDefault()
    update(addMessage(chats, id, text, new Date()))
    setText('')
  }

  const sendTime = (choice) => {
    update(proposeTime(chats, id, choice, new Date()))
    setPicking(false)
  }

  return (
    <main className="chat">
      <header className="chat__head">
        <ScreenHeader to="/chats" label="Chats" />
        <div className="chat__who">
          <Avatar name={person.name} tint={person.tint} />
          <div>
            <h1 className="chat__name">{person.name}</h1>
            <p className="chat__about">{person.about}</p>
          </div>
        </div>
      </header>

      <div className="chat__thread">
        {banner.to ? (
          <Link to={banner.to} className="chat__banner">
            {bannerContent}
          </Link>
        ) : (
          <div className="chat__banner">{bannerContent}</div>
        )}

        {/* role="log": screen readers announce a new message without moving focus */}
        <div role="log" aria-label={`Messages with ${person.name}`}>
          {messagesByDay(chat.messages, now).map((group) => (
            <section key={group.day} aria-label={group.label}>
              <p className="chat__day" aria-hidden="true">
                {group.label}
              </p>
              <ol className="chat__messages">
                {group.messages.map((message) =>
                  message.kind === 'proposal' ? (
                    <Proposal
                      key={message.id}
                      chat={chat}
                      proposal={message}
                      name={person.name}
                      onAccept={() => update(acceptProposal(chats, id, message.id))}
                      onChange={() => setPicking(true)}
                    />
                  ) : (
                    <li key={message.id} className={`chat__bubble chat__bubble--${message.from}`}>
                      <span className="visually-hidden">{message.from === 'me' ? 'You: ' : `${person.name}: `}</span>
                      {message.text}
                    </li>
                  ),
                )}
              </ol>
            </section>
          ))}
        </div>

        {!proposal && (
          <Button size="small" variant="secondary" className="chat__suggest" onClick={() => setPicking(true)}>
            Suggest a pickup time
          </Button>
        )}
      </div>

      <form className="chat__composer" onSubmit={send}>
        <TextField
          id="chat-message"
          label={`Message to ${person.name}`}
          variant="plain"
          placeholder="Message"
          value={text}
          onChange={(event) => setText(event.target.value)}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button type="submit" className="chat__send" disabled={!text.trim()} aria-label="Send message">
          <span aria-hidden="true">→</span>
        </button>
      </form>

      {/* the key starts the sheet over from the newest proposal */}
      <PickTimeSheet
        key={proposal?.id ?? 'first'}
        open={picking}
        name={person.name}
        day={proposal?.day ?? addDays(isoDay(now), 1)}
        time={proposal?.time ?? PICK_TIMES[1]}
        onClose={() => setPicking(false)}
        onSend={sendTime}
      />
    </main>
  )
}
