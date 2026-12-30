/**
 * Falling sakura petals drifting across the app (pure CSS animation).
 * Deterministic per-index placement so renders are stable.
 */
export function SakuraPetals({ count = 14 }: { count?: number }) {
  return (
    <div className="sakura-layer" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const x = (i * 73) % 100 // spread across the width
        const size = 9 + ((i * 7) % 9) // 9–17px
        const dur = 11 + ((i * 5) % 9) // 11–19s fall
        const delay = (i * 1.7) % 12 // staggered start
        return (
          <span
            key={i}
            className="sakura-petal"
            style={
              {
                '--x': `${x}%`,
                '--s': `${size}px`,
                '--d': `${dur}s`,
                '--delay': `${delay}s`,
              } as React.CSSProperties
            }
          />
        )
      })}
    </div>
  )
}

export default SakuraPetals
