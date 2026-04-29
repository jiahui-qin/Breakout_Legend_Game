// ============================================================
// Game Types
// ============================================================

export type BrickType = 'normal' | 'indestructible' | 'splitter'

export interface Brick {
  x: number
  y: number
  width: number
  height: number
  type: BrickType
  alive: boolean
  col: number
  row: number
}

export interface Ball {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

export interface Paddle {
  x: number
  y: number
  width: number
  height: number
}

export interface GameState {
  balls: Ball[]
  paddle: Paddle
  bricks: Brick[]
  level: number
  elapsedMs: number
  phase: GamePhase
  lastTime: number | null
}

// ============================================================
// Game Phase (discriminated union)
// ============================================================

export type GamePhase =
  | { phase: 'idle' }
  | { phase: 'playing'; level: number; startTime: number }
  | { phase: 'paused'; level: number; elapsed: number }
  | { phase: 'gameover'; level: number; elapsed: number }
  | { phase: 'victory'; elapsed: number }
  | { phase: 'leaderboard'; playerTime?: number; playerRank?: number }

// ============================================================
// Leaderboard types
// ============================================================

export interface LeaderboardEntry {
  name: string
  time: number
  displayTime: string
  rank: number
}

export interface LeaderboardResponse {
  ok: boolean
  data?: LeaderboardEntry[]
  error?: string
  rank?: number
}

// ============================================================
// Level definition
// ============================================================

export type CellType = '0' | 'N' | 'I' | 'S'
export type LevelGrid = CellType[][]

export interface LevelDefinition {
  grid: LevelGrid
  speedMultiplier: number
}
