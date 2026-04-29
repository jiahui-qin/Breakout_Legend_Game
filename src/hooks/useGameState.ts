import { useReducer, useRef, useCallback } from 'react'
import type { GamePhase, Ball, Brick, Paddle } from '../game/types'
import {
  buildBricks,
  buildInitialBalls,
  buildPaddle,
} from '../game/engine'
import {
  CANVAS_WIDTH,
  PADDLE_SPEED,
  TOTAL_LEVELS,
} from '../game/constants'

// ============================================================
// State shape
// ============================================================
export interface UseGameStateResult {
  phase: GamePhase
  level: number
  elapsedMs: number
  balls: Ball[]
  bricks: Brick[]
  paddle: Paddle
  nextBallId: number
  // Actions
  startGame: () => void
  pauseGame: () => void
  resumeGame: () => void
  restartGame: () => void
  quitToMenu: () => void
  handleVictory: (elapsed: number) => void
  handleGameOver: (level: number, elapsed: number) => void
  advanceLevel: () => void
  showLeaderboard: (playerTime?: number, playerRank?: number) => void
  // Mutable refs (for game loop)
  ballsRef: React.MutableRefObject<Ball[]>
  bricksRef: React.MutableRefObject<Brick[]>
  paddleRef: React.MutableRefObject<Paddle>
  nextBallIdRef: React.MutableRefObject<number>
  // Paddle input
  movePaddleByMouse: (canvasX: number) => void
  movePaddleByKey: (dir: 'left' | 'right') => void
}

// ============================================================
// Internal state
// ============================================================
interface State {
  phase: GamePhase
  level: number
  elapsedMs: number
}

type Action =
  | { type: 'START' }
  | { type: 'PAUSE'; elapsed: number }
  | { type: 'RESUME' }
  | { type: 'RESTART' }
  | { type: 'QUIT' }
  | { type: 'GAME_OVER'; level: number; elapsed: number }
  | { type: 'VICTORY'; elapsed: number }
  | { type: 'NEXT_LEVEL'; level: number }
  | { type: 'LEADERBOARD'; playerTime?: number; playerRank?: number }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'START':
      return {
        ...state,
        phase: { phase: 'playing', level: 1, startTime: Date.now() },
        level: 1,
        elapsedMs: 0,
      }
    case 'PAUSE':
      if (state.phase.phase !== 'playing') return state
      return {
        ...state,
        phase: { phase: 'paused', level: state.level, elapsed: action.elapsed },
        elapsedMs: action.elapsed,
      }
    case 'RESUME':
      if (state.phase.phase !== 'paused') return state
      return {
        ...state,
        phase: { phase: 'playing', level: state.level, startTime: Date.now() - state.elapsedMs },
      }
    case 'RESTART':
      return {
        phase: { phase: 'playing', level: 1, startTime: Date.now() },
        level: 1,
        elapsedMs: 0,
      }
    case 'QUIT':
      return {
        phase: { phase: 'idle' },
        level: 1,
        elapsedMs: 0,
      }
    case 'GAME_OVER':
      return {
        ...state,
        phase: { phase: 'gameover', level: action.level, elapsed: action.elapsed },
        elapsedMs: action.elapsed,
      }
    case 'VICTORY':
      return {
        ...state,
        phase: { phase: 'victory', elapsed: action.elapsed },
        elapsedMs: action.elapsed,
      }
    case 'NEXT_LEVEL':
      return {
        ...state,
        phase: { phase: 'playing', level: action.level, startTime: Date.now() - state.elapsedMs },
        level: action.level,
      }
    case 'LEADERBOARD':
      return {
        ...state,
        phase: { phase: 'leaderboard', playerTime: action.playerTime, playerRank: action.playerRank },
      }
    default:
      return state
  }
}

// ============================================================
// Hook
// ============================================================
export function useGameState(): UseGameStateResult {
  const [state, dispatch] = useReducer(reducer, {
    phase: { phase: 'idle' },
    level: 1,
    elapsedMs: 0,
  })

  // Mutable refs for game loop (avoid stale closures)
  const ballsRef = useRef<Ball[]>(buildInitialBalls(0))
  const bricksRef = useRef<Brick[]>(buildBricks(0))
  const paddleRef = useRef<Paddle>(buildPaddle(0))
  const nextBallIdRef = useRef<number>(2)

  const startGame = useCallback(() => {
    ballsRef.current = buildInitialBalls(0)
    bricksRef.current = buildBricks(0)
    paddleRef.current = buildPaddle(0)
    nextBallIdRef.current = 2
    dispatch({ type: 'START' })
  }, [])

  const pauseGame = useCallback((elapsed: number) => {
    dispatch({ type: 'PAUSE', elapsed })
  }, [])

  const resumeGame = useCallback(() => {
    dispatch({ type: 'RESUME' })
  }, [])

  const restartGame = useCallback(() => {
    ballsRef.current = buildInitialBalls(0)
    bricksRef.current = buildBricks(0)
    paddleRef.current = buildPaddle(0)
    nextBallIdRef.current = 2
    dispatch({ type: 'RESTART' })
  }, [])

  const quitToMenu = useCallback(() => {
    dispatch({ type: 'QUIT' })
  }, [])

  const handleVictory = useCallback((elapsed: number) => {
    dispatch({ type: 'VICTORY', elapsed })
  }, [])

  const handleGameOver = useCallback((level: number, elapsed: number) => {
    dispatch({ type: 'GAME_OVER', level, elapsed })
  }, [])

  const advanceLevel = useCallback(() => {
    const nextLevel = state.level + 1
    if (nextLevel > TOTAL_LEVELS) return
    const levelIndex = nextLevel - 1
    ballsRef.current = buildInitialBalls(levelIndex)
    bricksRef.current = buildBricks(levelIndex)
    paddleRef.current = buildPaddle(levelIndex)
    nextBallIdRef.current = 2
    dispatch({ type: 'NEXT_LEVEL', level: nextLevel })
  }, [state.level])

  const showLeaderboard = useCallback((playerTime?: number, playerRank?: number) => {
    dispatch({ type: 'LEADERBOARD', playerTime, playerRank })
  }, [])

  const movePaddleByMouse = useCallback((canvasX: number) => {
    const p = paddleRef.current
    p.x = Math.max(0, Math.min(CANVAS_WIDTH - p.width, canvasX - p.width / 2))
  }, [])

  const movePaddleByKey = useCallback((dir: 'left' | 'right') => {
    const p = paddleRef.current
    if (dir === 'left') {
      p.x = Math.max(0, p.x - PADDLE_SPEED)
    } else {
      p.x = Math.min(CANVAS_WIDTH - p.width, p.x + PADDLE_SPEED)
    }
  }, [])

  return {
    phase: state.phase,
    level: state.level,
    elapsedMs: state.elapsedMs,
    balls: ballsRef.current,
    bricks: bricksRef.current,
    paddle: paddleRef.current,
    nextBallId: nextBallIdRef.current,
    startGame,
    pauseGame: (elapsed: number) => pauseGame(elapsed),
    resumeGame,
    restartGame,
    quitToMenu,
    handleVictory,
    handleGameOver,
    advanceLevel,
    showLeaderboard,
    ballsRef,
    bricksRef,
    paddleRef,
    nextBallIdRef,
    movePaddleByMouse,
    movePaddleByKey,
  }
}
