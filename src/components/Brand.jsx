// Brand mark + illustration, drawn as original SVG.

export function Logo({ size = 24, className }) {
  const id = `lg-${size}`
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0.5" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor="#fcd21f" />
          <stop offset="1" stopColor="#f05a28" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M16 2.6l2.1 3.2 3.7-1.2.5 3.8 3.7 1.1-1.3 3.6 2.9 2.5-2.9 2.5 1.3 3.6-3.7 1.1-.5 3.8-3.7-1.2L16 28.6l-2.1-3.2-3.7 1.2-.5-3.8-3.7-1.1 1.3-3.6-2.9-2.5 2.9-2.5-1.3-3.6 3.7-1.1.5-3.8 3.7 1.2z"
      />
      <circle cx="16" cy="15.6" r="7.6" fill="#0a0b0e" />
      <path fill={`url(#${id})`} d="M16 9.7a5.9 5.9 0 1 0 5.9 5.9h-2.9a3 3 0 1 1-3-3z" />
      <circle cx="16" cy="15.6" r="1.3" fill={`url(#${id})`} />
    </svg>
  )
}

/** Friendly reading creature used on the home welcome banner. */
export function Mascot({ width = 190 }) {
  return (
    <svg width={width} viewBox="0 0 200 190" aria-hidden="true">
      <defs>
        <linearGradient id="m-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#f4b417" />
        </linearGradient>
        <linearGradient id="m-book" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b8fe8" />
          <stop offset="1" stopColor="#2f5fc4" />
        </linearGradient>
      </defs>
      {/* tail */}
      <path d="M150 150c22-2 36 6 34 18-1 9-12 10-15 3-2-5 3-8 6-6" fill="none" stroke="#f4b417" strokeWidth="9" strokeLinecap="round" />
      {/* spikes */}
      <g fill="#f27c28">
        <path d="M118 20l10-14 4 17z" />
        <path d="M134 30l15-9-2 18z" />
        <path d="M144 48l17-3-7 16z" />
        <path d="M149 68l16 3-11 12z" />
        <path d="M149 90l14 8-14 8z" />
        <path d="M145 112l11 11-15 4z" />
      </g>
      {/* body */}
      <path d="M70 70c0-36 22-58 50-56 28 2 38 30 36 64-2 30-6 60-24 76-14 12-40 12-54 0-12-12-10-40-8-84z" fill="url(#m-body)" />
      {/* visor */}
      <rect x="62" y="52" width="74" height="30" rx="15" fill="#2a2f6e" />
      <rect x="66" y="56" width="66" height="22" rx="11" fill="#4f46c8" />
      <path d="M74 68c4-6 8-6 12 0s8 6 12 0 8-6 12 0 8 6 12 0" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      {/* smile */}
      <path d="M92 98c6 6 16 6 22 0" fill="none" stroke="#7a4b08" strokeWidth="3" strokeLinecap="round" />
      {/* book */}
      <g transform="rotate(-14 70 125)">
        <path d="M30 100l40 8v52l-40-8z" fill="url(#m-book)" stroke="#173a8a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M70 108l40-8v52l-40 8z" fill="#6f9cf0" stroke="#173a8a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M38 112l24 5M38 122l24 5M38 132l24 5M78 117l24-5M78 127l24-5M78 137l24-5" stroke="#d9e6ff" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      {/* hands */}
      <ellipse cx="44" cy="122" rx="9" ry="8" fill="#f4b417" stroke="#c98a0c" strokeWidth="2" />
      <ellipse cx="118" cy="128" rx="9" ry="8" fill="#f4b417" stroke="#c98a0c" strokeWidth="2" />
      {/* feet */}
      <ellipse cx="88" cy="166" rx="14" ry="7" fill="#f4b417" />
      <ellipse cx="124" cy="164" rx="12" ry="6" fill="#f4b417" />
    </svg>
  )
}
