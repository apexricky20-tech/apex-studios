import { FX } from '../lib/fx'

// Silk ribbons that close every page. They move only with the scroll (see index.css), never by themselves.
export default function Silk() {
  if (!FX.silk) return null
  return (
    <div className="silk" aria-hidden="true">
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M0 ${40 + i * 9} C200 ${i * 14} 380 ${120 - i * 8} 600 ${62 + i * 4} S1000 ${10 + i * 16} 1200 ${48 + i * 8}`} />
        ))}
      </svg>
    </div>
  )
}
