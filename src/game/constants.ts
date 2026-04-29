// ============================================================
// Game Constants
// ============================================================

export const CANVAS_WIDTH = 800
export const CANVAS_HEIGHT = 600

// HUD strip height
export const HUD_HEIGHT = 60

// Game area height (below HUD)
export const GAME_AREA_HEIGHT = CANVAS_HEIGHT - HUD_HEIGHT

// Brick area: top 200px of game area
export const BRICK_AREA_TOP = HUD_HEIGHT
export const BRICK_AREA_HEIGHT = 200

// Brick dimensions
export const BRICK_WIDTH = 60
export const BRICK_HEIGHT = 20
export const BRICK_GAP = 4
export const BRICK_COLS = 12
export const BRICK_ROWS = 8

// Brick area offset (centers the brick grid)
export const BRICK_OFFSET_X = (CANVAS_WIDTH - (BRICK_COLS * (BRICK_WIDTH + BRICK_GAP) - BRICK_GAP)) / 2
export const BRICK_OFFSET_Y = BRICK_AREA_TOP + 10

// Ball
export const BALL_RADIUS = 7
export const BALL_BASE_VX = 3
export const BALL_BASE_VY = -3

// Paddle
export const PADDLE_HEIGHT = 12
export const PADDLE_BASE_WIDTH = 100
export const PADDLE_MIN_WIDTH = 60
export const PADDLE_Y = CANVAS_HEIGHT - 50
export const PADDLE_SPEED = 8

// Physics
export const MAX_BALLS = 8
export const TOTAL_LEVELS = 10

// Colors
export const COLORS = {
  background: '#030014',
  paddle: '#7C3AED',
  ball: '#E0E7FF',
  brickNormal: '#1E3A5F',
  brickIndestructible: '#374151',
  brickSplitter: '#D97706',
  accent: '#6366F1',
  danger: '#EF4444',
  victory: '#F59E0B',
  hudBg: 'rgba(3,0,20,0.9)',
  hudBorder: 'rgba(99,102,241,0.3)',
} as const
