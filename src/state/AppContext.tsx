import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { useGoals } from '../hooks/useGoals'
import { useDueNotifications } from '../hooks/useNotifications'
import { playTick, setSoundEnabled, soundEnabled } from '../lib/sfx'
import { makeConfettiBurst, type Piece } from '../lib/confetti'

type GoalsApi = ReturnType<typeof useGoals>

interface AppContextValue extends GoalsApi {
  sound: boolean
  toggleSound: () => void
  toast: string | null
  showToast: (msg: string) => void
  confetti: Piece[]
  burstConfetti: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const goalsApi = useGoals()
  useDueNotifications(goalsApi.goals)

  const [sound, setSound] = useState(soundEnabled())
  const [toast, setToast] = useState<string | null>(null)
  const [confetti, setConfetti] = useState<Piece[]>([])
  const toastTimer = useRef<number | undefined>(undefined)
  const confettiTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const toggleSound = useCallback(() => {
    setSound((prev) => {
      const next = !prev
      setSoundEnabled(next)
      if (next) playTick()
      return next
    })
  }, [])

  const burstConfetti = useCallback(() => {
    setConfetti(makeConfettiBurst())
    window.clearTimeout(confettiTimer.current)
    confettiTimer.current = window.setTimeout(() => setConfetti([]), 2800)
  }, [])

  const value: AppContextValue = {
    ...goalsApi,
    sound,
    toggleSound,
    toast,
    showToast,
    confetti,
    burstConfetti,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
