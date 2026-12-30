import { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../state/AppContext'
import { isTauri } from '../lib/storage'
import { applyTheme, getTheme, type Theme } from '../lib/theme'
import { APP_VERSION } from '../version'

function Row({
  title,
  desc,
  children,
}: {
  title: string
  desc?: string
  children?: React.ReactNode
}) {
  return (
    <div className="setting-row">
      <div className="setting-text">
        <h3>{title}</h3>
        {desc && <p>{desc}</p>}
      </div>
      {children && <div className="setting-control">{children}</div>}
    </div>
  )
}

export default function SettingsScreen() {
  const { sound, toggleSound, loadExamples, showToast, goals } = useApp()
  const [theme, setTheme] = useState<Theme>(getTheme())

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
    showToast(next === 'dark' ? 'Modo oscuro activado' : 'Modo claro activado')
  }

  const handleLoadExamples = () => {
    const n = loadExamples()
    showToast(n ? `${n} ejemplos añadidos` : 'Los 10 ejemplos ya están cargados')
  }

  return (
    <div className="screen settings-screen">
      <motion.div
        className="hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="hero-tagline">Personaliza cómo se comporta tu daruma.</p>
      </motion.div>

      <section className="settings-card" aria-label="Ajustes">
        <Row
          title="Sonidos"
          desc="Pincel, taiko y clicks al pintar ojos y marcar pasos."
        >
          <button
            className={`switch ${sound ? 'on' : ''}`}
            role="switch"
            aria-checked={sound}
            aria-label="Activar sonidos"
            onClick={toggleSound}
          >
            <span className="switch-knob" />
          </button>
        </Row>

        <Row
          title="Modo oscuro"
          desc="Templo de noche: papel oscuro con las mismas flores de sakura."
        >
          <button
            className={`switch ${theme === 'dark' ? 'on' : ''}`}
            role="switch"
            aria-checked={theme === 'dark'}
            aria-label="Activar modo oscuro"
            onClick={toggleTheme}
          >
            <span className="switch-knob" />
          </button>
        </Row>

        <Row
          title="Metas de ejemplo"
          desc="Añade 10 metas de demostración para probar la app."
        >
          <button className="btn btn-ghost btn-mini" onClick={handleLoadExamples}>
            Cargar
          </button>
        </Row>

        <Row
          title="Tus metas"
          desc={
            isTauri
              ? 'Se guardan en este equipo, junto a la aplicación.'
              : 'Se guardan solo en este navegador.'
          }
        >
          <span className="setting-badge">{goals.length}</span>
        </Row>
      </section>

      <section className="settings-about">
        <h2>
          <span className="tradition-ja">「達磨」</span> Sobre DARUMA
        </h2>
        <p>
          Inspirado en el daruma japonés, una muñeca de equilibrio que siempre se levanta cuando cae.
          Al fijar una meta se pinta un ojo; al cumplirla, el otro. El lema es{' '}
          <em>七転八起</em>: «cuelga siete veces, levántate ocho».
        </p>
        <p className="settings-version">Versión {APP_VERSION}</p>
      </section>
    </div>
  )
}
