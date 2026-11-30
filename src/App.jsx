import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav.jsx'
import Home from './pages/Home.jsx'
import Categories from './pages/Categories.jsx'
import Category from './pages/Category.jsx'
import Nearby from './pages/Nearby.jsx'
import Search from './pages/Search.jsx'
import Seller from './pages/Seller.jsx'
import StarterMove from './pages/StarterMove.jsx'
import StarterEssentials from './pages/StarterEssentials.jsx'
import StarterFinding from './pages/StarterFinding.jsx'
import StarterPack from './pages/StarterPack.jsx'
import StarterAllSet from './pages/StarterAllSet.jsx'
import StarterVan from './pages/StarterVan.jsx'
import Guide from './pages/Guide.jsx'
import GuideRooms from './pages/GuideRooms.jsx'
import GuideRoom from './pages/GuideRoom.jsx'
import GuideSummary from './pages/GuideSummary.jsx'
import Sell from './pages/Sell.jsx'
import You from './pages/You.jsx'
import Saved from './pages/Saved.jsx'
import MyListings from './pages/MyListings.jsx'
import Handovers from './pages/Handovers.jsx'
import ShareStory from './pages/ShareStory.jsx'
import Notifications from './pages/Notifications.jsx'
import Settings from './pages/Settings.jsx'
import SettingsName from './pages/SettingsName.jsx'
import SettingsNeighbourhood from './pages/SettingsNeighbourhood.jsx'
import SettingsMoveIn from './pages/SettingsMoveIn.jsx'
import SettingsRadius from './pages/SettingsRadius.jsx'
import SettingsLanguage from './pages/SettingsLanguage.jsx'
import ItemDetails from './pages/ItemDetails.jsx'
import Chats from './pages/Chats.jsx'
import Chat from './pages/Chat.jsx'
import Welcome from './pages/Welcome.jsx'
import { readJson, writeJson } from './data/storage.js'

// Set by "Get started": the Welcome screen is shown on the first visit only
const WELCOMED_KEY = 'nx-welcomed'

// The only screens with the bottom navigation. Every other screen (item page,
// flows, chat thread, settings, sub-pages of You) has none.
const SCREENS_WITH_NAV = ['/', '/categories', '/nearby', '/chats', '/you']

export default function App() {
  const { pathname } = useLocation()
  const [welcomed, setWelcomed] = useState(() => readJson(WELCOMED_KEY, false))
  // Only Home is gated: a shared link to an item still opens that item
  const showWelcome = pathname === '/' && !welcomed
  // a category page (/category/furniture) keeps the navigation too
  const showNav = (SCREENS_WITH_NAV.includes(pathname) || pathname.startsWith('/category/')) && !showWelcome

  const start = () => {
    writeJson(WELCOMED_KEY, true)
    setWelcomed(true)
  }
  // Nearby is a full-screen map: the page itself must not scroll
  const isMap = pathname === '/nearby'

  // Start every screen at the top, like a native app
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const classes = ['app', showNav && 'app--with-nav', isMap && 'app--map']

  return (
    <div className={classes.filter(Boolean).join(' ')}>
      <Routes>
        <Route path="/" element={showWelcome ? <Welcome onStart={start} /> : <Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/category/:id" element={<Category />} />
        <Route path="/item/:id" element={<ItemDetails />} />
        <Route path="/seller/:id" element={<Seller />} />
        <Route path="/nearby" element={<Nearby />} />
        <Route path="/search" element={<Search />} />
        <Route path="/starter-pack" element={<StarterMove />} />
        <Route path="/starter-pack/essentials" element={<StarterEssentials />} />
        <Route path="/starter-pack/finding" element={<StarterFinding />} />
        <Route path="/starter-pack/pack" element={<StarterPack />} />
        <Route path="/starter-pack/all-set" element={<StarterAllSet />} />
        <Route path="/starter-pack/van" element={<StarterVan />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/guide/rooms" element={<GuideRooms />} />
        <Route path="/guide/room/:id" element={<GuideRoom />} />
        <Route path="/guide/summary" element={<GuideSummary />} />
        <Route path="/post" element={<Sell />} />
        <Route path="/edit/:id" element={<Sell />} />
        <Route path="/chats" element={<Chats />} />
        <Route path="/chats/:id" element={<Chat />} />
        <Route path="/inbox" element={<Navigate to="/chats" replace />} />
        <Route path="/you" element={<You />} />
        <Route path="/you/saved" element={<Saved />} />
        <Route path="/you/listings" element={<MyListings />} />
        <Route path="/you/handovers" element={<Handovers />} />
        <Route path="/you/handovers/story" element={<ShareStory />} />
        <Route path="/you/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/name" element={<SettingsName />} />
        <Route path="/settings/neighbourhood" element={<SettingsNeighbourhood />} />
        <Route path="/settings/move-in" element={<SettingsMoveIn />} />
        <Route path="/settings/radius" element={<SettingsRadius />} />
        <Route path="/settings/language" element={<SettingsLanguage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showNav && <BottomNav />}
    </div>
  )
}
