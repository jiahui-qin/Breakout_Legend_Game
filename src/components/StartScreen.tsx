import GlassCard from './GlassCard'

interface StartScreenProps {
  onStart: () => void
  onLeaderboard: () => void
}

export default function StartScreen({ onStart, onLeaderboard }: StartScreenProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ zIndex: 20 }}
    >
      <GlassCard className="flex flex-col items-center gap-6 text-center" style={{ minWidth: 360 }}>
        {/* Title */}
        <div>
          <h1
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 36,
              color: '#E0E7FF',
              letterSpacing: '0.1em',
              textShadow: '0 0 30px rgba(99,102,241,0.8), 0 0 60px rgba(124,58,237,0.4)',
              lineHeight: 1.1,
            }}
          >
            BREAKOUT
          </h1>
          <h1
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 36,
              color: '#6366F1',
              letterSpacing: '0.1em',
              textShadow: '0 0 30px rgba(99,102,241,0.8)',
              lineHeight: 1.1,
            }}
          >
            LEGEND
          </h1>
        </div>

        {/* Subtitle */}
        <p
          style={{
            color: 'rgba(224,231,255,0.5)',
            fontSize: 13,
            letterSpacing: '0.2em',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          10 LEVELS · NO LIVES · PURE SURVIVAL
        </p>

        {/* Divider */}
        <div
          style={{
            width: '100%',
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)',
          }}
        />

        {/* Instructions */}
        <div style={{ color: 'rgba(224,231,255,0.45)', fontSize: 12, fontFamily: 'Inter, sans-serif', textAlign: 'left', lineHeight: 1.8 }}>
          <div>🖱 Mouse / Arrow Keys — Move paddle</div>
          <div>⌨ P — Pause  ·  R — Restart  ·  ESC — Menu</div>
          <div>💥 Destroy all bricks to advance</div>
          <div>⊕ Splitter bricks spawn extra balls!</div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onStart}
            style={{
              width: '100%',
              padding: '14px 0',
              background: 'linear-gradient(135deg, #6366F1, #7C3AED)',
              border: 'none',
              borderRadius: 10,
              color: '#E0E7FF',
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: '0.15em',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 30px rgba(99,102,241,0.7)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 20px rgba(99,102,241,0.4)'
              ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
            }}
          >
            START GAME
          </button>

          <button
            onClick={onLeaderboard}
            style={{
              width: '100%',
              padding: '12px 0',
              background: 'transparent',
              border: '1px solid rgba(99,102,241,0.35)',
              borderRadius: 10,
              color: 'rgba(224,231,255,0.7)',
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.15em',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(99,102,241,0.7)'
              ;(e.currentTarget as HTMLButtonElement).style.color = '#E0E7FF'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(99,102,241,0.35)'
              ;(e.currentTarget as HTMLButtonElement).style.color = 'rgba(224,231,255,0.7)'
            }}
          >
            LEADERBOARD
          </button>
        </div>
      </GlassCard>
    </div>
  )
}
