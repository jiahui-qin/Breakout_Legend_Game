import GlassCard from './GlassCard'

interface PauseOverlayProps {
  level: number
  elapsed: number
  onResume: () => void
  onRestart: () => void
  onQuit: () => void
}

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60).toString().padStart(2, '0')
  const s = (total % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function PauseOverlay({ level, elapsed, onResume, onRestart, onQuit }: PauseOverlayProps) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ zIndex: 20, background: 'rgba(3,0,20,0.7)', backdropFilter: 'blur(4px)' }}
    >
      <GlassCard className="flex flex-col items-center gap-5 text-center" style={{ minWidth: 300 }}>
        <div>
          <h2
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 26,
              color: '#E0E7FF',
              letterSpacing: '0.15em',
            }}
          >
            PAUSED
          </h2>
        </div>

        <div style={{ color: 'rgba(224,231,255,0.5)', fontSize: 13, fontFamily: 'Inter, sans-serif' }}>
          <div>LEVEL {level} / 10</div>
          <div style={{ marginTop: 4, fontFamily: 'Orbitron, sans-serif', color: '#6366F1', fontSize: 18 }}>
            {formatTime(elapsed)}
          </div>
        </div>

        <div
          style={{
            width: '100%',
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.3), transparent)',
          }}
        />

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onResume}
            style={primaryBtn}
            onMouseEnter={e => btnHover(e, true)}
            onMouseLeave={e => btnHover(e, false)}
          >
            RESUME
          </button>
          <button
            onClick={onRestart}
            style={secondaryBtn}
            onMouseEnter={e => secHover(e, true)}
            onMouseLeave={e => secHover(e, false)}
          >
            RESTART
          </button>
          <button
            onClick={onQuit}
            style={ghostBtn}
            onMouseEnter={e => ghostHover(e, true)}
            onMouseLeave={e => ghostHover(e, false)}
          >
            QUIT TO MENU
          </button>
        </div>
      </GlassCard>
    </div>
  )
}

const primaryBtn: React.CSSProperties = {
  width: '100%',
  padding: '13px 0',
  background: 'linear-gradient(135deg, #6366F1, #7C3AED)',
  border: 'none',
  borderRadius: 10,
  color: '#E0E7FF',
  fontFamily: 'Orbitron, sans-serif',
  fontWeight: 700,
  fontSize: 14,
  letterSpacing: '0.15em',
  cursor: 'pointer',
  boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
  transition: 'all 0.2s',
}

const secondaryBtn: React.CSSProperties = {
  width: '100%',
  padding: '11px 0',
  background: 'rgba(99,102,241,0.1)',
  border: '1px solid rgba(99,102,241,0.3)',
  borderRadius: 10,
  color: '#E0E7FF',
  fontFamily: 'Orbitron, sans-serif',
  fontWeight: 700,
  fontSize: 13,
  letterSpacing: '0.15em',
  cursor: 'pointer',
  transition: 'all 0.2s',
}

const ghostBtn: React.CSSProperties = {
  width: '100%',
  padding: '11px 0',
  background: 'transparent',
  border: '1px solid rgba(239,68,68,0.25)',
  borderRadius: 10,
  color: 'rgba(239,68,68,0.7)',
  fontFamily: 'Orbitron, sans-serif',
  fontWeight: 700,
  fontSize: 13,
  letterSpacing: '0.15em',
  cursor: 'pointer',
  transition: 'all 0.2s',
}

function btnHover(e: React.MouseEvent, enter: boolean) {
  const btn = e.currentTarget as HTMLButtonElement
  btn.style.boxShadow = enter ? '0 6px 30px rgba(99,102,241,0.6)' : '0 4px 20px rgba(99,102,241,0.4)'
  btn.style.transform = enter ? 'translateY(-1px)' : 'translateY(0)'
}

function secHover(e: React.MouseEvent, enter: boolean) {
  const btn = e.currentTarget as HTMLButtonElement
  btn.style.background = enter ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.1)'
}

function ghostHover(e: React.MouseEvent, enter: boolean) {
  const btn = e.currentTarget as HTMLButtonElement
  btn.style.color = enter ? '#EF4444' : 'rgba(239,68,68,0.7)'
  btn.style.borderColor = enter ? 'rgba(239,68,68,0.5)' : 'rgba(239,68,68,0.25)'
}

import React from 'react'
