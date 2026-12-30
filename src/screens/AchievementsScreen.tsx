import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../state/AppContext'
import { KANJI_MEANINGS, type Goal } from '../types'
import Daruma from '../components/Daruma'
import { shareYearSummary } from '../lib/share'

function yearOf(g: Goal): number {
  return new Date(g.completedAt ?? g.createdAt).getFullYear()
}

export default function AchievementsScreen() {
  const { goals, showToast, burstConfetti } = useApp()
  const currentYear = new Date().getFullYear()
  const [sharing, setSharing] = useState<number | null>(null)

  const completed = useMemo(
    () => goals.filter((g) => g.status === 'completed'),
    [goals],
  )

  const years = useMemo(() => {
    const set = new Set<number>(completed.map(yearOf))
    set.add(currentYear)
    return [...set].sort((a, b) => b - a)
  }, [completed, currentYear])

  const share = async (year: number) => {
    if (sharing !== null) return
    setSharing(year)
    try {
      const count = completed.filter((g) => yearOf(g) === year).length
      if (count === 0) {
        showToast(`Aún no hay metas cumplidas en ${year}`)
        return
      }
      await shareYearSummary(goals, year)
      burstConfetti()
      showToast(`Logros de ${year} listos para compartir`)
    } catch {
      showToast('No se pudo generar la imagen')
    } finally {
      setSharing(null)
    }
  }

  return (
    <div className="screen achievements-screen">
      <motion.div
        className="hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="hero-tagline">
          Cada meta cumplida queda guardada aquí. Compártelas para que otros vean lo que has
          conseguido.
        </p>
      </motion.div>

      <section className="logros" aria-label="Metas cumplidas">
        <motion.h2
          className="logros-title"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <span className="tradition-ja">「達成」</span> Mis logros
        </motion.h2>

        {completed.length === 0 ? (
          <div className="empty">
            <Daruma eyes={0} color="shu" kanji="願" size={150} />
            <h3>Aún no hay metas cumplidas</h3>
            <p>
              Cuando pintes el segundo ojo de un daruma, la meta se guardará aquí para siempre.
            </p>
          </div>
        ) : (
          years.map((year) => {
            const list = completed
              .filter((g) => yearOf(g) === year)
              .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
            if (list.length === 0 && year !== currentYear) return null
            return (
              <div className="logros-year" key={year}>
                <div className="logros-year-head">
                  <h3>
                    {year}
                    <span className="logros-count">
                      {list.length === 1 ? '1 meta cumplida' : `${list.length} metas cumplidas`}
                    </span>
                  </h3>
                  <button
                    className="btn btn-primary"
                    onClick={() => share(year)}
                    disabled={sharing !== null || list.length === 0}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M12 3v12m0-12l-4 4m4-4l4 4M5 15v4a2 2 0 002 2h10a2 2 0 002-2v-4"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {sharing === year ? 'Generando…' : `Compartir logros de ${year}`}
                  </button>
                </div>

                {list.length === 0 ? (
                  <p className="logros-empty-year">
                    Este año aún no has cumplido ninguna meta. ¡El primer ojo ya está pintado!
                  </p>
                ) : (
                  <div className="logros-grid">
                    {list.map((g, i) => (
                      <motion.article
                        key={g.id}
                        className="logro-card"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.3) }}
                      >
                        <Daruma eyes={2} color={g.color} kanji={g.kanji} size={92} />
                        <div className="logro-info">
                          <h4>{g.title}</h4>
                          {g.completedAt && (
                            <p className="logro-date">
                              Cumplida el{' '}
                              {new Date(g.completedAt).toLocaleDateString('es-ES', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </p>
                          )}
                          {KANJI_MEANINGS[g.kanji] && (
                            <p className="logro-kanji">
                              <span>{g.kanji}</span> {KANJI_MEANINGS[g.kanji].short} ·{' '}
                              {KANJI_MEANINGS[g.kanji].meaning}
                            </p>
                          )}
                        </div>
                        <span className="logro-seal" aria-hidden="true">
                          達成
                        </span>
                      </motion.article>
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </section>
    </div>
  )
}
