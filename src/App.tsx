import React, { useState } from 'react'
import StarfieldBackground from './components/StarfieldBackground'
import StartScreen from './components/StartScreen'
import GameCanvas from './components/GameCanvas'
import PauseOverlay from './components/PauseOverlay'
import GameOverScreen from './components/GameOverScreen'
import VictoryScreen from './components/VictoryScreen'
import Leaderboard from './components/Leaderboard'
import { useGameState } from './hooks/useGameState'
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './game/constants'

export default function App() {
  const gameState = useGameState()
  const { phase, level } = gameState
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmitScore = async (name: string) => {
    if (phase.phase !== 'victory') return
    const timeMs = phase.elapsed
    const timeSec = Math.round(timeMs / 1000)

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, time: timeSec }),
      })
      const json = await res.json()
      if (json.ok) {
        gameState.showLeaderboard(timeSec, json.rank)
      } else {
        // Show leaderboard even on error
        gameState.showLeaderboard(timeSec)
      }
    } catch {
      // Show leaderboard even on network error
      gameState.showLeaderboard()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSkipScore = () => {
    gameState.showLeaderboard()
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#030014',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Starfield background */}
      <StarfieldBackground />

      {/* Game area wrapper */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: CANVAS_WIDTH,
          zIndex: 1,
        }}
      >
        {/* Always render canvas when not idle/leaderboard */}
        {(phase.phase === 'playing' || phase.phase === 'paused' || phase.phase === 'gameover' || phase.phase === 'victory') && (
          <GameCanvas gameState={gameState} />
        )}

        {/* Start screen (idle) */}
        {phase.phase === 'idle' && (
          <div
            style={{
              width: CANVAS_WIDTH,
              height: CANVAS_HEIGHT,
              position: 'relative',
              maxWidth: '100%',
            }}
          >
            <StartScreen
              onStart={gameState.startGame}
              onLeaderboard={() => gameState.showLeaderboard()}
            />
          </div>
        )}

        {/* Overlays */}
        {phase.phase === 'paused' && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <PauseOverlay
              level={phase.level}
              elapsed={phase.elapsed}
              onResume={gameState.resumeGame}
              onRestart={gameState.restartGame}
              onQuit={gameState.quitToMenu}
            />
          </div>
        )}

        {phase.phase === 'gameover' && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <GameOverScreen
              level={phase.level}
              elapsed={phase.elapsed}
              onRetry={gameState.restartGame}
              onMenu={gameState.quitToMenu}
            />
          </div>
        )}

        {phase.phase === 'victory' && (
          <div style={{ position: 'absolute', inset: 0 }}>
            <VictoryScreen
              elapsed={phase.elapsed}
              onSubmit={handleSubmitScore}
              onSkip={handleSkipScore}
              isSubmitting={isSubmitting}
            />
          </div>
        )}

        {/* Leaderboard */}
        {phase.phase === 'leaderboard' && (
          <div
            style={{
              width: CANVAS_WIDTH,
              height: CANVAS_HEIGHT,
              position: 'relative',
              maxWidth: '100%',
            }}
          >
            <Leaderboard
              playerTime={phase.playerTime}
              playerRank={phase.playerRank}
              onClose={gameState.quitToMenu}
            />
          </div>
        )}
      </div>

      {/* Footer credits */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          right: 16,
          color: 'rgba(99,102,241,0.3)',
          fontSize: 10,
          fontFamily: 'Inter, sans-serif',
          letterSpacing: '0.1em',
          zIndex: 2,
        }}
      >
        POWERED BY EDGEONE PAGES
      </div>
    </div>
  )
}
