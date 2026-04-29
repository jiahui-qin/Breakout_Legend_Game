import React, { useState } from 'react'
import GlassCard from './GlassCard'

interface VictoryScreenProps {
  elapsed: number
  onSubmit: (name: string) => void
  onSkip: () => void
  isSubmitting?: boolean
}

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60).toString().padStart(2, '0')
  const s = (total % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function VictoryScreen({ elapsed, onSubmit, onSkip, isSubmitting = false }: VictoryScreenProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Please enter your name')
      return
    }
    if (trimmed.length > 20) {
      setError('Name must be 20 characters or less')
      return
    }
    setError('')
    onSubmit(trimmed)
  }

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ zIndex: 20, background: 'rgba(3,0,20,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <GlassCard className="flex flex-col items-center gap-5 text-center" style={{ minWidth: 360, maxWidth: 420 }}>
        {/* Stars */}
        <div style={{ fontSize: 36, letterSpacing: '0.2em' }}>✨🏆✨</div>

        {/* Title */}
        <div>
          <h2
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 26,
              color: '#F59E0B',
              letterSpacing: '0.1em',
              textShadow: '0 0 30px rgba(245,158,11,0.6)',
            }}
          >
            BREAKOUT COMPLETE
          </h2>
          <p
            style={{
              marginTop: 6,
              color: 'rgba(224,231,255,0.5)',
              fontSize: 12,
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.15em',
            }}
          >
            ALL 10 LEVELS CONQUERED
          </p>
        </div>

        {/* Time display */}
        <div
          style={{
            background: 'rgba(245,158,11,0.08)',
            border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 10,
            padding: '12px 32px',
          }}
        >
          <div style={{ color: 'rgba(224,231,255,0.4)', fontSize: 11, letterSpacing: '0.15em', fontFamily: 'Orbitron, sans-serif' }}>
            TOTAL TIME
          </div>
          <div
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 32,
              color: '#F59E0B',
              textShadow: '0 0 20px rgba(245,158,11,0.5)',
            }}
          >
            {formatTime(elapsed)}
          </div>
        </div>

        <div
          style={{
            width: '100%',
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.3), transparent)',
          }}
        />

        {/* Name input form */}
        <form onSubmit={handleSubmit} style={{ width: '100%' }} className="flex flex-col gap-3">
          <label
            style={{
              color: 'rgba(224,231,255,0.6)',
              fontSize: 12,
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.08em',
              textAlign: 'left',
            }}
          >
            Enter your name for the leaderboard
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={20}
            placeholder="Your name..."
            disabled={isSubmitting}
            style={{
              width: '100%',
              padding: '10px 14px',
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'rgba(99,102,241,0.3)'}`,
              borderRadius: 8,
              color: '#E0E7FF',
              fontFamily: 'Inter, sans-serif',
              fontSize: 15,
              outline: 'none',
            }}
            onFocus={e => {
              e.currentTarget.style.borderColor = 'rgba(99,102,241,0.7)'
              e.currentTarget.style.boxShadow = '0 0 0 2px rgba(99,102,241,0.15)'
            }}
            onBlur={e => {
              e.currentTarget.style.borderColor = error ? 'rgba(239,68,68,0.5)' : 'rgba(99,102,241,0.3)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          />
          {error && (
            <p style={{ color: '#EF4444', fontSize: 12, fontFamily: 'Inter, sans-serif', textAlign: 'left' }}>
              {error}
            </p>
          )}
          <div style={{ fontSize: 11, color: 'rgba(224,231,255,0.3)', fontFamily: 'Inter, sans-serif', textAlign: 'right' }}>
            {name.length}/20
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                flex: 1,
                padding: '13px 0',
                background: isSubmitting ? 'rgba(245,158,11,0.3)' : 'linear-gradient(135deg, #D97706, #F59E0B)',
                border: 'none',
                borderRadius: 10,
                color: '#030014',
                fontFamily: 'Orbitron, sans-serif',
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: '0.12em',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 20px rgba(245,158,11,0.3)',
              }}
            >
              {isSubmitting ? 'SUBMITTING...' : 'SUBMIT'}
            </button>
            <button
              type="button"
              onClick={onSkip}
              disabled={isSubmitting}
              style={{
                flex: 1,
                padding: '13px 0',
                background: 'transparent',
                border: '1px solid rgba(99,102,241,0.3)',
                borderRadius: 10,
                color: 'rgba(224,231,255,0.5)',
                fontFamily: 'Orbitron, sans-serif',
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: '0.12em',
                cursor: 'pointer',
              }}
            >
              SKIP
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  )
}
