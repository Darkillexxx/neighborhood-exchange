import { useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import BrandHeader from '../components/BrandHeader.jsx'
import Button from '../components/Button.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ScreenTitle from '../components/ScreenTitle.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import {
  chatPerson,
  chatPreview,
  chatSubject,
  chatTime,
  groupChats,
  lastMessage,
  loadChats,
  pickupsLabel,
  pickupsThisWeek,
} from '../data/chats.js'
import { getAllItems } from '../data/postedItems.js'
import './Chats.css'

/** The Chats tab: conversations with sellers ("Buying") and buyers ("Selling"). */
export default function Chats() {
  const [now] = useState(() => new Date())
  const [chats] = useState(() => loadChats(now))
  const [items] = useState(getAllItems)
  const summary = pickupsLabel(pickupsThisWeek(chats, now))

  if (chats.length === 0) {
    return (
      <main className="screen chats">
        <BrandHeader />
        <EmptyState
          title={
            <>
              No chats
              <br />
              yet.
            </>
          }
          text="When you reserve something, the chat with that neighbour appears here."
          action={<Button to="/starter-pack">Find my Starter Pack</Button>}
        />
      </main>
    )
  }

  return (
    <main className="screen chats">
      <BrandHeader right={summary && <span>{summary}</span>} />
      <ScreenTitle>Chats.</ScreenTitle>

      {groupChats(chats).map((group) => (
        <section key={group.id} className="chats__group" aria-labelledby={`chats-${group.id}`}>
          <SectionLabel>
            <span id={`chats-${group.id}`}>{group.label}</span>
          </SectionLabel>
          <ul className="chats__list">
            {group.chats.map((chat) => {
              const person = chatPerson(chat, items)
              const last = lastMessage(chat)
              return (
                <li key={chat.id} className="chat-row">
                  <Link to={`/chats/${chat.id}`} className="chat-row__body">
                    <Avatar name={person.name} tint={person.tint} size={44} />
                    <span className="chat-row__text">
                      <span className="chat-row__title">
                        {person.name} · {chatSubject(chat, items)}
                      </span>
                      <span className="chat-row__preview">{chatPreview(chat)}</span>
                    </span>
                    <span className="chat-row__end">
                      {last && (
                        <time dateTime={last.at} className="chat-row__time">
                          {chatTime(last.at, now)}
                        </time>
                      )}
                      {chat.unread && (
                        <span className="chat-row__unread">
                          <span className="visually-hidden">Unread</span>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </main>
  )
}
