import { HashRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AppProvider, useApp } from './state/AppContext'
import { initTheme } from './lib/theme'
import HomeScreen from './screens/HomeScreen'
import TraditionScreen from './screens/TraditionScreen'
import SettingsScreen from './screens/SettingsScreen'
import AchievementsScreen from './screens/AchievementsScreen'
import BottomNav from './components/BottomNav'
import { Confetti } from './components/Confetti'
import Daruma from './components/Daruma'
import SakuraPetals from './components/SakuraPetals'
import { Lantern, ToriiGate } from './components/TempleDecor'

function Header() {
  const { sound, toggleSound } = useApp()
  return (
    <header className="header">
      <NavLink to="/" className="logo-daruma" aria-label="Inicio">
        <motion.span
          className="logo-spin"
          initial={{ scale: 0, rotate: -40 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14 }}
          whileHover={{ rotate: [0, -6, 6, -3, 0] }}
        >
          <Daruma eyes={2} color="shu" kanji="続" size={56} />
        </motion.span>
      </NavLink>

      <div className="header-text">
        <ToriiGate size={64} className="header-torii" />
        <Lantern size={30} className="header-lantern left" />
        <Lantern size={30} className="header-lantern right" />
        <h1>
          DARUMA<span className="header-ja">目標記録</span>
        </h1>
      </div>

      <button
        className="btn btn-ghost btn-mini sound-btn"
        onClick={toggleSound}
        aria-label={sound ? 'Silenciar sonidos' : 'Activar sonidos'}
        title={sound ? 'Silenciar' : 'Activar sonido'}
      >
        {sound ? (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path
              d="M16.5 8.5a5 5 0 010 7M18.8 6.2a8.2 8.2 0 010 11.6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path
              d="M17 9.5l4 5M21 9.5l-4 5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
    </header>
  )
}

function Toast() {
  const { toast } = useApp()
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className="toast"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Shell() {
  const { confetti } = useApp()
  return (
    <div className="app">
      <div className="bg-temple" aria-hidden="true">
        <span className="bg-sun" />
        <span className="bg-waves" />
      </div>
      <SakuraPetals />

      <Confetti pieces={confetti} />
      <Toast />
      <Header />

      <div className="content">
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/tradition" element={<TraditionScreen />} />
          <Route path="/logros" element={<AchievementsScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <BottomNav />
    </div>
  )
}

export default function App() {
  initTheme()
  return (
    <AppProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </AppProvider>
  )
}
