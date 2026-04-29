import React, { useEffect, useState } from 'react'
import GlassCard from './GlassCard'
import type { LeaderboardEntry } from '../game/types'

interface LeaderboardProps {
  playerTime?: number
  playerRank?: number
  onClose: () => void
}

const RANK_COLORS = ['#F59E0B', '#94A3B8', '#CD7F32']
const RANK_LABELS = ['🥇', '🥈', '🥉']

export default function Leaderboard({ playerTime, playerRank, onClose }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        setLoading(true)
        setError('')
        const res = await fetch('/api/leaderboard')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        if (!cancelled) {
          if (json.ok && Array.isArray(json.data)) {
            setEntries(json.data)
          } else {
            setError(json.error || 'Failed to load leaderboard')
          }
        }
      } catch (err) {
        if (!cancelled) setError('Network error — leaderboard unavailable')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ zIndex: 20, background: 'rgba(3,0,20,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <GlassCard className="flex flex-col gap-5" style={{ minWidth: 380, maxWidth: 480, width: '90%' }}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2
            style={{
              fontFamily: 'Orbitron, sans-serif',
              fontWeight: 700,
              fontSize: 18,
              color: '#F59E0B',
              letterSpacing: '0.12em',
              textShadow: '0 0 20px rgba(245,158,11,0.4)',
            }}
          >
            TOP 10 SURVIVORS
          </h2>
          <button
            onClick={onClose}
            aria-label="Close leaderboard"
            style={{
              background: 'rgba(99,102,241,0.1)',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: 6,
              padding: '4px 12px',
              color: 'rgba(224,231,255,0.6)',
              fontSize: 11,
              fontFamily: 'Orbitron, sans-serif',
              letterSpacing: '0.1em',
              cursor: 'pointer',
            }}
          >
            CLOSE
          </button>
        </div>

        <div
          style={{
            width: '100%',
            height: 1,
            background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.3), transparent)',
          }}
        />

        {/* Content */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div
              style={{
                width: 32,
                height: 32,
                border: '3px solid rgba(99,102,241,0.2)',
                borderTopColor: '#6366F1',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        )}

        {error && !loading && (
          <div
            style={{
              padding: '16px',
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 8,
              color: 'rgba(239,68,68,0.8)',
              fontSize: 13,
              fontFamily: 'Inter, sans-serif',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {entries.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  color: 'rgba(224,231,255,0.3)',
                  fontSize: 13,
                  fontFamily: 'Inter, sans-serif',
                  padding: '24px 0',
                }}
              >
                No entries yet. Be the first!
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {/* Table header */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 1fr 80px',
                    gap: 8,
                    padding: '6px 10px',
                    color: 'rgba(224,231,255,0.3)',
                    fontSize: 11,
                    letterSpacing: '0.15em',
                    fontFamily: 'Orbitron, sans-serif',
                  }}
                >
                  <span>#</span>
                  <span>NAME</span>
                  <span style={{ textAlign: 'right' }}>TIME</span>
                </div>

                {/* Entries */}
                {entries.map((entry) => {
                  const isCurrentPlayer = playerTime !== undefined && entry.time === playerTime && entry.rank === playerRank
                  const rankColor = entry.rank <= 3 ? RANK_COLORS[entry.rank - 1] : 'rgba(224,231,255,0.7)'

                  return (
                    <div
                      key={entry.rank}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '40px 1fr 80px',
                        gap: 8,
                        padding: '10px 10px',
                        borderRadius: 8,
                        background: isCurrentPlayer
                          ? 'rgba(245,158,11,0.1)'
                          : entry.rank <= 3
                          ? 'rgba(255,255,255,0.03)'
                          : 'transparent',
                        border: isCurrentPlayer
                          ? '1px solid rgba(245,158,11,0.3)'
                          : '1px solid transparent',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'Orbitron, sans-serif',
                          fontWeight: 700,
                          fontSize: 14,
                          color: rankColor,
                        }}
                      >
                        {entry.rank <= 3 ? RANK_LABELS[entry.rank - 1] : entry.rank}
                      </span>
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: 14,
                          color: isCurrentPlayer ? '#F59E0B' : '#E0E7FF',
                          fontWeight: isCurrentPlayer ? 600 : 400,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.name}
                        {isCurrentPlayer && (
                          <span style={{ marginLeft: 6, fontSize: 11, color: 'rgba(245,158,11,0.7)' }}>
                            (you)
                          </span>
                        )}
                      </span>
                      <span
                        style={{
                          fontFamily: 'Orbitron, sans-serif',
                          fontSize: 13,
                          color: rankColor,
                          textAlign: 'right',
                          fontWeight: 700,
                        }}
                      >
                        {entry.displayTime}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Player rank (if not in top 10) */}
            {playerRank !== undefined && playerRank > 10 && (
              <div
                style={{
                  marginTop: 4,
                  padding: '10px 12px',
                  background: 'rgba(245,158,11,0.06)',
                  border: '1px solid rgba(245,158,11,0.2)',
                  borderRadius: 8,
                  color: 'rgba(245,158,11,0.8)',
                  fontSize: 12,
                  fontFamily: 'Orbitron, sans-serif',
                  textAlign: 'center',
                  letterSpacing: '0.1em',
                }}
              >
                YOUR RANK: #{playerRank}
              </div>
            )}
          </>
        )}
      </GlassCard>
    </div>
  )
}
