import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { useApp } from '../state/AppContext'
import { AddGoalForm } from '../components/AddGoalForm'
import { GoalCard } from '../components/GoalCard'
import { EditGoalModal } from '../components/EditGoalModal'
import { QuoteBanner } from '../components/QuoteBanner'
import Daruma from '../components/Daruma'
import { playTaiko } from '../lib/sfx'
import type { Goal } from '../types'

type Filter = 'all' | 'active' | 'completed'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'active', label: 'En progreso' },
  { key: 'completed', label: 'Cumplidos' },
]

function dayKey(ts: number) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function computeStreak(goals: Goal[]): number {
  const days = new Set(
    goals.filter((g) => g.status === 'completed' && g.completedAt).map((g) => dayKey(g.completedAt!)),
  )
  if (!days.size) return 0
  let streak = 0
  const cur = new Date()
  if (!days.has(dayKey(cur.getTime()))) cur.setDate(cur.getDate() - 1)
  while (days.has(dayKey(cur.getTime()))) {
    streak++
    cur.setDate(cur.getDate() - 1)
  }
  return streak
}

export default function HomeScreen() {
  const {
    goals,
    addGoal,
    updateGoal,
    completeGoal,
    reopenGoal,
    removeGoal,
    reorderGoals,
    addSubtask,
    toggleSubtask,
    removeSubtask,
    loadExamples,
    showToast,
    burstConfetti,
  } = useApp()

  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<Goal | null>(null)
  const dragId = useRef<string | null>(null)

  const stats = useMemo(() => {
    const total = goals.length
    const completed = goals.filter((g) => g.status === 'completed').length
    const streak = computeStreak(goals)
    return {
      total,
      completed,
      active: total - completed,
      pct: total ? completed / total : 0,
      streak,
    }
  }, [goals])

  const visible = useMemo(() => {
    if (filter === 'all') return goals
    return goals.filter((g) => g.status === (filter === 'completed' ? 'completed' : 'active'))
  }, [goals, filter])

  const handleComplete = (id: string) => {
    completeGoal(id)
    burstConfetti()
    window.setTimeout(playTaiko, 180)
  }

  const handleLoadExamples = () => {
    const n = loadExamples()
    showToast(n ? `${n} ejemplos añadidos` : 'Los 10 ejemplos ya están cargados')
  }

  const handleDragStart = (id: string) => {
    dragId.current = id
  }

  const handleDrop = (targetId: string) => {
    const from = dragId.current
    dragId.current = null
    if (!from || from === targetId) return
    reorderGoals(from, targetId)
  }

  const statRows = [
    { num: stats.total, label: 'Metas' },
    { num: stats.active, label: 'En curso' },
    { num: stats.completed, label: 'Cumplidas', gold: true },
    { num: stats.streak, label: 'Racha (días)', streak: true },
  ]

  return (
    <div className="screen home-screen">
      <motion.div
        className="hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="hero-tagline">
          Fija tu meta y pinta un ojo. Al cumplirla, pinta el otro. El daruma no se rinde.
        </p>
      </motion.div>

      <QuoteBanner />

      <section className="stats" aria-label="Progreso global">
        {statRows.map((s) => (
          <div className="stat" key={s.label}>
            <span className={`stat-num ${s.gold ? 'gold' : ''} ${s.streak ? 'streak' : ''}`}>
              {s.num}
            </span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}

        <div className="stat-bar-wrap">
          <div className="stat-bar-label">
            <span>Progreso</span>
            <span>{Math.round(stats.pct * 100)}%</span>
          </div>
          <div className="stat-bar">
            <motion.div
              className="stat-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${stats.pct * 100}%` }}
              transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            />
          </div>
        </div>

        <div className="data-actions">
          <button className="btn btn-ghost btn-mini" onClick={handleLoadExamples}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 5v14M5 12h14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            Cargar 10 ejemplos
          </button>
        </div>
      </section>

      <AddGoalForm onAdd={addGoal} />

      <LayoutGroup>
        <nav className="filters" aria-label="Filtrar metas">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-btn ${filter === f.key ? 'on' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {filter === f.key && (
                <motion.span
                  layoutId="filter-pill"
                  className="filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="filter-label">{f.label}</span>
            </button>
          ))}
        </nav>

        <main className="goal-grid">
          <AnimatePresence mode="popLayout">
            {visible.map((goal, i) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                index={i}
                onComplete={handleComplete}
                onReopen={reopenGoal}
                onRemove={removeGoal}
                onEdit={setEditing}
                onAddSubtask={addSubtask}
                onToggleSubtask={toggleSubtask}
                onRemoveSubtask={removeSubtask}
                onDragStart={() => handleDragStart(goal.id)}
                onDrop={handleDrop}
              />
            ))}
          </AnimatePresence>

          {visible.length === 0 && (
            <motion.div
              className="empty"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <motion.div
                animate={{ rotate: [-3, 3, -3] }}
                transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
              >
                <Daruma eyes={0} color="murasaki" kanji="願" size={200} />
              </motion.div>
              <h3>
                {filter === 'completed'
                  ? 'Todavía no has completado ninguna meta'
                  : filter === 'active'
                    ? 'Sin metas en progreso'
                    : 'Tu primer daruma te espera'}
              </h3>
              <p>
                {filter === 'all'
                  ? 'Crea una meta: al fijarla se pinta el primer ojo, y el segundo cuando la cumplas.'
                  : 'Cambia de filtro o crea una nueva meta.'}
              </p>
            </motion.div>
          )}
        </main>
      </LayoutGroup>

      <EditGoalModal goal={editing} onSave={updateGoal} onClose={() => setEditing(null)} />
    </div>
  )
}
