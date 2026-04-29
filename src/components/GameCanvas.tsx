import React, { useRef, useEffect, useCallback, useState } from 'react'
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  TOTAL_LEVELS,
} from '../game/constants'
import {
  stepPhysics,
  renderFrame,
} from '../game/engine'
import type { UseGameStateResult } from '../hooks/useGameState'
import HUD from './HUD'

interface GameCanvasProps {
  gameState: UseGameStateResult
}

export default function GameCanvas({ gameState }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  const elapsedMsRef = useRef<number>(0)
  const gameStartTimeRef = useRef<number>(0)
  const isPausedRef = useRef<boolean>(false)
  const splitterPulseRef = useRef<number>(0)
  const pulseTimeRef = useRef<number>(0)

  // For HUD display — force re-render periodically
  const [hudData, setHudData] = useState({ level: 1, elapsedMs: 0, ballCount: 1 })

  const {
    phase,
    level,
    ballsRef,
    bricksRef,
    paddleRef,
    nextBallIdRef,
    pauseGame,
    resumeGame,
    handleVictory,
    handleGameOver,
    advanceLevel,
    movePaddleByMouse,
    movePaddleByKey,
  } = gameState

  // ── Game loop ────────────────────────────────────────────
  const runLoop = useCallback((timestamp: number) => {
    if (isPausedRef.current) return

    const delta = lastTimeRef.current === 0 ? 16 : timestamp - lastTimeRef.current
    lastTimeRef.current = timestamp

    // Accumulate elapsed
    elapsedMsRef.current += delta

    // Splitter pulse
    pulseTimeRef.current += delta
    splitterPulseRef.current = (Math.sin(pulseTimeRef.current * 0.004) + 1) / 2

    // Physics step
    const result = stepPhysics(
      ballsRef.current,
      bricksRef.current,
      paddleRef.current,
      nextBallIdRef.current
    )

    ballsRef.current = result.balls
    bricksRef.current = result.bricks
    nextBallIdRef.current = result.nextBallId

    // Render
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx) {
        renderFrame(ctx, {
          balls: ballsRef.current,
          paddle: paddleRef.current,
          bricks: bricksRef.current,
          level,
          elapsedMs: elapsedMsRef.current,
          phase,
          lastTime: null,
        }, splitterPulseRef.current)
      }
    }

    // Update HUD (throttle to ~10fps for react state)
    if (timestamp - lastTimeRef.current < 16) {
      setHudData({
        level,
        elapsedMs: elapsedMsRef.current,
        ballCount: ballsRef.current.length,
      })
    }

    // Check win/lose
    if (result.gameOver) {
      isPausedRef.current = true
      handleGameOver(level, elapsedMsRef.current)
      return
    }

    if (result.levelComplete) {
      isPausedRef.current = true
      if (level >= TOTAL_LEVELS) {
        handleVictory(elapsedMsRef.current)
      } else {
        // Brief delay before next level
        setTimeout(() => {
          advanceLevel()
        }, 400)
      }
      return
    }

    rafRef.current = requestAnimationFrame(runLoop)
  }, [level, phase, ballsRef, bricksRef, paddleRef, nextBallIdRef, handleGameOver, handleVictory, advanceLevel])

  // ── Start/Resume loop when phase is 'playing' ────────────
  useEffect(() => {
    if (phase.phase === 'playing') {
      isPausedRef.current = false
      lastTimeRef.current = 0

      // Sync elapsed from phase
      if (phase.phase === 'playing' && 'startTime' in phase) {
        elapsedMsRef.current = Date.now() - phase.startTime
      }

      rafRef.current = requestAnimationFrame(runLoop)
    } else {
      isPausedRef.current = true
      cancelAnimationFrame(rafRef.current)
    }

    return () => {
      cancelAnimationFrame(rafRef.current)
    }
  }, [phase.phase, runLoop])

  // ── HUD update loop (separate) ───────────────────────────
  useEffect(() => {
    if (phase.phase !== 'playing') return

    const intervalId = setInterval(() => {
      setHudData(prev => ({
        ...prev,
        level,
        elapsedMs: elapsedMsRef.current,
        ballCount: Math.max(0, ballsRef.current.length),
      }))
    }, 100)

    return () => clearInterval(intervalId)
  }, [phase.phase, level, ballsRef])

  // ── Mouse input ──────────────────────────────────────────
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (phase.phase !== 'playing') return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const scaleX = CANVAS_WIDTH / rect.width
    const canvasX = (e.clientX - rect.left) * scaleX
    movePaddleByMouse(canvasX)
  }, [phase.phase, movePaddleByMouse])

  // ── Keyboard input ───────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        movePaddleByKey('left')
        e.preventDefault()
      } else if (e.key === 'ArrowRight') {
        movePaddleByKey('right')
        e.preventDefault()
      } else if (e.key === 'p' || e.key === 'P') {
        if (phase.phase === 'playing') {
          isPausedRef.current = true
          cancelAnimationFrame(rafRef.current)
          pauseGame(elapsedMsRef.current)
        } else if (phase.phase === 'paused') {
          resumeGame()
        }
      } else if (e.key === 'r' || e.key === 'R') {
        if (phase.phase === 'paused' || phase.phase === 'gameover') {
          gameState.restartGame()
        }
      } else if (e.key === 'Escape') {
        if (phase.phase !== 'idle') {
          gameState.quitToMenu()
        }
      } else if (e.key === 'Enter') {
        if (phase.phase === 'paused') {
          resumeGame()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [phase.phase, pauseGame, resumeGame, movePaddleByKey, gameState])

  return (
    <div
      style={{
        position: 'relative',
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        maxWidth: '100%',
      }}
    >
      {/* HUD strip */}
      {phase.phase === 'playing' && (
        <HUD
          level={hudData.level}
          totalLevels={TOTAL_LEVELS}
          elapsedMs={hudData.elapsedMs}
          ballCount={hudData.ballCount}
          onPause={() => {
            if (phase.phase === 'playing') {
              isPausedRef.current = true
              cancelAnimationFrame(rafRef.current)
              pauseGame(elapsedMsRef.current)
            }
          }}
        />
      )}

      {/* Game canvas */}
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onMouseMove={handleMouseMove}
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          cursor: phase.phase === 'playing' ? 'none' : 'default',
          borderRadius: 12,
          boxShadow: '0 0 40px rgba(99,102,241,0.15), 0 0 80px rgba(99,102,241,0.06)',
        }}
      />
    </div>
  )
}
