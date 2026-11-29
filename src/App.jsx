import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { MessageSquare } from 'lucide-react'
import BottomNav from './components/BottomNav.jsx'
import Home from './pages/Home.jsx'
import Nearby from './pages/Nearby.jsx'
import PostItem from './pages/PostItem.jsx'
import Profile from './pages/Profile.jsx'
import ItemDetails from './pages/ItemDetails.jsx'
import Placeholder from './pages/Placeholder.jsx'

// The only screens with the bottom navigation. Every other screen (item page,
// flows, chat thread, settings, sub-pages of You) has none.
// All categories and Category browse join this list with #9.
const SCREENS_WITH_NAV = ['/', '/nearby', '/chats', '/you']

export default function App() {
  const { pathname } = useLocation()
  const showNav = SCREENS_WITH_NAV.includes(pathname)
  // Nearby is a full-screen map: the page itself must not scroll
  const isMap = pathname === '/nearby'

  // Start every screen at the top, like a native app
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={['app', showNav && 'app--with-nav', isMap && 'app--map'].filter(Boolean).join(' ')}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/item/:id" element={<ItemDetails />} />
        <Route path="/nearby" element={<Nearby />} />
        <Route path="/post" element={<PostItem />} />
        <Route path="/edit/:id" element={<PostItem />} />
        <Route
          path="/chats"
          element={<Placeholder icon={MessageSquare} title="Chats" text="Chats with buyers and sellers will appear here." />}
        />
        <Route path="/inbox" element={<Navigate to="/chats" replace />} />
        <Route path="/you" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showNav && <BottomNav />}
    </div>
  )
}
