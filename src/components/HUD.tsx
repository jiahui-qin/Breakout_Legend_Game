import GlassCard from './GlassCard'

interface HUDProps {
  level: number
  totalLevels: number
  elapsedMs: number
  ballCount: number
  onPause: () => void
}

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60).toString().padStart(2, '0')
  const s = (total % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function HUD({ level, totalLevels, elapsedMs, ballCount, onPause }: HUDProps) {
  return (
    <div
      className="absolute top-0 left-0 right-0 flex items-center justify-between px-4"
      style={{
        height: 60,
        background: 'rgba(3,0,20,0.85)',
        borderBottom: '1px solid rgba(99,102,241,0.3)',
        fontFamily: 'Orbitron, sans-serif',
        zIndex: 10,
      }}
    >
      {/* Level */}
      <div className="flex items-center gap-2">
        <span
          style={{
            color: '#6366F1',
            fontSize: 11,
            letterSpacing: '0.15em',
            fontWeight: 700,
          }}
        >
          LEVEL
        </span>
        <span
          style={{
            color: '#E0E7FF',
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          {level}
        </span>
        <span style={{ color: 'rgba(224,231,255,0.3)', fontSize: 14 }}>/ {totalLevels}</span>
      </div>

      {/* Timer */}
      <div
        style={{
          color: '#E0E7FF',
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.05em',
          textShadow: '0 0 12px rgba(99,102,241,0.6)',
        }}
      >
        {formatTime(elapsedMs)}
      </div>

      {/* Balls + Pause */}
      <div className="flex items-center gap-4">
        {/* Ball dots */}
        <div className="flex items-center gap-1" aria-label={`${ballCount} balls in play`}>
          {Array.from({ length: ballCount }).map((_, i) => (
            <span
              key={i}
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#E0E7FF',
                boxShadow: '0 0 6px rgba(224,231,255,0.8)',
              }}
            />
          ))}
        </div>

        {/* Pause button */}
        <button
          onClick={onPause}
          aria-label="Pause game"
          style={{
            background: 'rgba(99,102,241,0.15)',
            border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: 6,
            padding: '4px 12px',
            color: '#E0E7FF',
            fontSize: 11,
            letterSpacing: '0.1em',
            fontFamily: 'Orbitron, sans-serif',
            cursor: 'pointer',
            fontWeight: 700,
          }}
          onMouseEnter={e => {
            (e.target as HTMLButtonElement).style.background = 'rgba(99,102,241,0.3)'
          }}
          onMouseLeave={e => {
            (e.target as HTMLButtonElement).style.background = 'rgba(99,102,241,0.15)'
          }}
        >
          PAUSE
        </button>
      </div>
    </div>
  )
}
