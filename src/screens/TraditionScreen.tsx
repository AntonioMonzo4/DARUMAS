import { motion } from 'framer-motion'
import { TraditionSection } from '../components/TraditionSection'

export default function TraditionScreen() {
  return (
    <div className="screen tradition-screen">
      <motion.div
        className="hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="hero-tagline">
          El daruma no es un adorno: es una promesa que te devuelve la mirada hasta que la cumples.
        </p>
      </motion.div>
      <TraditionSection />
    </div>
  )
}
