import React from 'react'
import GlassCard from './GlassCard'

interface GameOverScreenProps {
  level: number
  elapsed: number
  onRetry: () => void
  onMenu: () => void
}

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60).toString().padStart(2, '0')
  const s = (total % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function GameOverScreen({ level, elapsed, onRetry, onMenu }: GameOverScreenProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ zIndex: 20, background: 'rgba(3,0,20,0.8)', backdropFilter: 'blur(6px)' }}
    >
      <GlassCard className="flex flex-col items-center gap-5 text-center" style={{ minWidth: 320 }}>
        {/* Icon */}
        <div style={{ fontSize: 48, lineHeight: 1 }}>💀</div>

        {/* Title */}
        <div>
          <h2
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 24,
              color: '#EF4444',
              letterSpacing: '0.15em',
              textShadow: '0 0 20px rgba(239,68,68,0.6)',
            }}
          >
            ALL BALLS LOST
          </h2>
        </div>

        {/* Stats */}
        <div
          style={{
            background: 'rgba(239,68,68,0.06)',
            border: '1px solid rgba(239,68,68,0.15)',
            borderRadius: 10,
            padding: '12px 24px',
            width: '100%',
          }}
        >
          <div style={{ color: 'rgba(224,231,255,0.5)', fontSize: 11, letterSpacing: '0.15em', fontFamily: 'Orbitron, sans-serif' }}>
            REACHED LEVEL
          </div>
          <div style={{ color: '#E0E7FF', fontSize: 28, fontFamily: 'Orbitron, sans-serif', fontWeight: 700 }}>
            {level} / 10
          </div>
          <div style={{ color: 'rgba(224,231,255,0.4)', fontSize: 11, marginTop: 4, fontFamily: 'Inter, sans-serif' }}>
            Survived for
          </div>
          <div style={{ color: '#6366F1', fontSize: 22, fontFamily: 'Orbitron, sans-serif', fontWeight: 700 }}>
            {formatTime(elapsed)}
          </div>
        </div>

        <div className="flex gap-3 w-full">
          <button
            onClick={onRetry}
            style={{
              flex: 1,
              padding: '13px 0',
              background: 'linear-gradient(135deg, #6366F1, #7C3AED)',
              border: 'none',
              borderRadius: 10,
              color: '#E0E7FF',
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.12em',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
            }}
          >
            RETRY
          </button>
          <button
            onClick={onMenu}
            style={{
              flex: 1,
              padding: '13px 0',
              background: 'transparent',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: 10,
              color: 'rgba(224,231,255,0.7)',
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.12em',
              cursor: 'pointer',
            }}
          >
            MENU
          </button>
        </div>
      </GlassCard>
    </div>
  )
}
