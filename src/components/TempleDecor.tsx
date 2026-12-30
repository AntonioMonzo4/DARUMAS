/** Vermillion torii gate ( shrine entrance ). */
export function ToriiGate({ size = 72, className }: { size?: number; className?: string }) {
  const h = Math.round((size * 84) / 120)
  return (
    <svg
      className={className}
      width={size}
      height={h}
      viewBox="0 0 120 84"
      aria-hidden="true"
    >
      {/* kasagi — curved top beam */}
      <path d="M4 16 Q60 2 116 16 L111 25 Q60 13 9 25 Z" fill="#c8372a" />
      <path d="M4 16 Q60 2 116 16 L114 20 Q60 7 6 20 Z" fill="#8f1f14" />
      {/* nuki — second beam */}
      <rect x="14" y="31" width="92" height="8" rx="3.5" fill="#c8372a" />
      {/* gakuzuka — center strut with gold plaque */}
      <rect x="55" y="22" width="10" height="12" rx="1.5" fill="#8f1f14" />
      <rect x="56.5" y="23.5" width="7" height="9" rx="1" fill="#d9a83c" />
      {/* hashira — pillars, leaning inward */}
      <path d="M27 22 L20 78 L33 78 L38 22 Z" fill="#c8372a" />
      <path d="M93 22 L100 78 L87 78 L82 22 Z" fill="#c8372a" />
      <path d="M27 22 L20 78 L24 78 L31 22 Z" fill="#8f1f14" opacity="0.55" />
      <path d="M93 22 L100 78 L96 78 L89 22 Z" fill="#8f1f14" opacity="0.55" />
      {/* pillar bases */}
      <rect x="17" y="74" width="18" height="7" rx="2.5" fill="#34271d" />
      <rect x="85" y="74" width="18" height="7" rx="2.5" fill="#34271d" />
    </svg>
  )
}

/** Red paper chochin lantern, swaying gently (CSS animation). */
export function Lantern({ size = 40, className }: { size?: number; className?: string }) {
  const h = Math.round((size * 58) / 40)
  return (
    <svg
      className={`lantern ${className ?? ''}`}
      width={size}
      height={h}
      viewBox="0 0 40 58"
      aria-hidden="true"
    >
      {/* cord */}
      <line x1="20" y1="0" x2="20" y2="12" stroke="#8b755c" strokeWidth="2" />
      {/* caps */}
      <rect x="12" y="10" width="16" height="4.5" rx="1.5" fill="#34271d" />
      <rect x="13" y="47" width="14" height="4.5" rx="1.5" fill="#34271d" />
      {/* paper body */}
      <path
        d="M13 14.5 C6 18 4 26 4 31 C4 38 7 44 13 47 L27 47 C33 44 36 38 36 31 C36 26 34 18 27 14.5 Z"
        fill="#e2452f"
      />
      {/* ribs */}
      <g stroke="#b32415" strokeWidth="1.7" fill="none" strokeLinecap="round">
        <path d="M6 23 Q20 27 34 23" />
        <path d="M4.5 31 Q20 35.5 35.5 31" />
        <path d="M7 39 Q20 42.5 33 39" />
      </g>
      {/* warm glow */}
      <ellipse cx="16" cy="24" rx="4" ry="6" fill="#ffd9a8" opacity="0.5" />
    </svg>
  )
}
