import type { Ball, Brick, Paddle, GameState } from './types'
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  BALL_RADIUS,
  PADDLE_HEIGHT,
  PADDLE_Y,
  BRICK_WIDTH,
  BRICK_HEIGHT,
  BRICK_GAP,
  BRICK_OFFSET_X,
  BRICK_OFFSET_Y,
  BRICK_COLS,
  BRICK_ROWS,
  BALL_BASE_VX,
  BALL_BASE_VY,
  PADDLE_BASE_WIDTH,
  PADDLE_MIN_WIDTH,
  MAX_BALLS,
  TOTAL_LEVELS,
  COLORS,
  HUD_HEIGHT,
} from './constants'
import { LEVELS } from './levels'
import type { CellType } from './types'

// ============================================================
// Build brick grid from level definition
// ============================================================
export function buildBricks(levelIndex: number): Brick[] {
  const level = LEVELS[levelIndex]
  if (!level) return []

  const bricks: Brick[] = []
  const rows = Math.min(level.grid.length, BRICK_ROWS)

  for (let row = 0; row < rows; row++) {
    const gridRow = level.grid[row]
    const cols = Math.min(gridRow.length, BRICK_COLS)
    for (let col = 0; col < cols; col++) {
      const cell: CellType = gridRow[col] as CellType
      if (cell === '0') continue

      const x = BRICK_OFFSET_X + col * (BRICK_WIDTH + BRICK_GAP)
      const y = BRICK_OFFSET_Y + row * (BRICK_HEIGHT + BRICK_GAP)

      bricks.push({
        x,
        y,
        width: BRICK_WIDTH,
        height: BRICK_HEIGHT,
        type: cell === 'I' ? 'indestructible' : cell === 'S' ? 'splitter' : 'normal',
        alive: true,
        col,
        row,
      })
    }
  }

  return bricks
}

// ============================================================
// Build initial balls for level start
// ============================================================
export function buildInitialBalls(levelIndex: number): Ball[] {
  const multiplier = LEVELS[levelIndex]?.speedMultiplier ?? 1.0
  const vx = BALL_BASE_VX * multiplier * (Math.random() < 0.5 ? 1 : -1)
  const vy = BALL_BASE_VY * multiplier

  return [{
    id: 1,
    x: CANVAS_WIDTH / 2,
    y: PADDLE_Y - BALL_RADIUS - 2,
    vx,
    vy,
    radius: BALL_RADIUS,
  }]
}

// ============================================================
// Build initial paddle for level
// ============================================================
export function buildPaddle(levelIndex: number): Paddle {
  const shrink = levelIndex >= 2 ? (levelIndex - 1) * 5 : 0
  const width = Math.max(PADDLE_MIN_WIDTH, PADDLE_BASE_WIDTH - shrink)
  return {
    x: CANVAS_WIDTH / 2 - width / 2,
    y: PADDLE_Y,
    width,
    height: PADDLE_HEIGHT,
  }
}

// ============================================================
// Count destructible bricks remaining
// ============================================================
export function countDestructible(bricks: Brick[]): number {
  return bricks.filter(b => b.alive && b.type !== 'indestructible').length
}

// ============================================================
// AABB collision detection: ball vs rect
// Returns { hit, faceX, faceY }
// faceX = true means left/right face was hit
// faceY = true means top/bottom face was hit
// ============================================================
function ballVsRect(
  ball: Ball,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): { hit: boolean; faceX: boolean; faceY: boolean } {
  const bLeft = ball.x - ball.radius
  const bRight = ball.x + ball.radius
  const bTop = ball.y - ball.radius
  const bBottom = ball.y + ball.radius

  if (bRight < rx || bLeft > rx + rw || bBottom < ry || bTop > ry + rh) {
    return { hit: false, faceX: false, faceY: false }
  }

  // Determine overlap on each axis
  const overlapLeft = bRight - rx
  const overlapRight = (rx + rw) - bLeft
  const overlapTop = bBottom - ry
  const overlapBottom = (ry + rh) - bTop

  const minOverlapX = Math.min(overlapLeft, overlapRight)
  const minOverlapY = Math.min(overlapTop, overlapBottom)

  if (minOverlapX < minOverlapY) {
    return { hit: true, faceX: true, faceY: false }
  } else {
    return { hit: true, faceX: false, faceY: true }
  }
}

// ============================================================
// Spawn 2 new balls from a splitter brick
// ============================================================
function spawnSplitterBalls(
  source: Ball,
  brickCenterX: number,
  brickCenterY: number,
  currentBalls: Ball[],
  nextId: number
): Ball[] {
  if (currentBalls.length >= MAX_BALLS) return []

  const speed = Math.sqrt(source.vx * source.vx + source.vy * source.vy)
  const baseAngle = Math.atan2(source.vy, source.vx)
  const spread = Math.PI / 4 // 45 degrees

  const newBalls: Ball[] = []
  const slots = MAX_BALLS - currentBalls.length

  const angles = [baseAngle + spread, baseAngle - spread]
  for (let i = 0; i < Math.min(2, slots); i++) {
    const angle = angles[i]
    newBalls.push({
      id: nextId + i,
      x: brickCenterX,
      y: brickCenterY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: BALL_RADIUS,
    })
  }

  return newBalls
}

// ============================================================
// Main physics step — returns updated state + events
// ============================================================
export interface StepResult {
  balls: Ball[]
  bricks: Brick[]
  levelComplete: boolean
  gameOver: boolean
  nextBallId: number
}

export function stepPhysics(
  balls: Ball[],
  bricks: Brick[],
  paddle: Paddle,
  nextBallId: number
): StepResult {
  let newBalls: Ball[] = balls.map(b => ({ ...b }))
  const newBricks: Brick[] = bricks.map(b => ({ ...b }))
  const spawnedBalls: Ball[] = []
  let currentNextId = nextBallId

  // Process each ball
  const survivingBalls: Ball[] = []

  for (const ball of newBalls) {
    let { x, y, vx, vy } = ball

    // Move
    x += vx
    y += vy

    // Wall bounces: left/right
    if (x - ball.radius <= 0) {
      x = ball.radius
      vx = Math.abs(vx)
    } else if (x + ball.radius >= CANVAS_WIDTH) {
      x = CANVAS_WIDTH - ball.radius
      vx = -Math.abs(vx)
    }

    // Top wall
    if (y - ball.radius <= HUD_HEIGHT) {
      y = HUD_HEIGHT + ball.radius
      vy = Math.abs(vy)
    }

    // Bottom: ball lost
    if (y - ball.radius > CANVAS_HEIGHT) {
      // Don't add to surviving — ball is gone
      continue
    }

    // Paddle collision
    const paddleCollision = ballVsRect(
      { ...ball, x, y },
      paddle.x,
      paddle.y,
      paddle.width,
      paddle.height
    )

    if (paddleCollision.hit) {
      if (paddleCollision.faceY && vy > 0) {
        // Top/bottom hit — typically top of paddle
        y = paddle.y - ball.radius
        vy = -Math.abs(vy)

        // Apply horizontal deflection based on hit position
        const hitPos = (x - paddle.x) / paddle.width // 0..1
        const deflect = (hitPos - 0.5) * 2 // -1..1
        const speed = Math.sqrt(vx * vx + vy * vy)
        vx = deflect * speed * 0.8
        // Ensure vy maintains most of speed
        const remainingSpeed = Math.sqrt(Math.max(0, speed * speed - vx * vx))
        vy = -remainingSpeed

        // Clamp vx to avoid near-horizontal ball
        const minVy = speed * 0.3
        if (Math.abs(vy) < minVy) {
          vy = -minVy
          vx = Math.sign(vx) * Math.sqrt(speed * speed - minVy * minVy)
        }
      } else if (paddleCollision.faceX) {
        vx = -vx
      }
    }

    // Brick collisions
    let hitBrick = false
    for (const brick of newBricks) {
      if (!brick.alive) continue
      if (hitBrick) break // one brick per frame per ball

      const coll = ballVsRect(
        { ...ball, x, y },
        brick.x,
        brick.y,
        brick.width,
        brick.height
      )

      if (!coll.hit) continue

      hitBrick = true

      // Bounce
      if (coll.faceX) {
        vx = -vx
      } else {
        vy = -vy
      }

      // Indestructible: bounces but never destroyed
      if (brick.type === 'indestructible') {
        continue
      }

      // Normal & splitter: destroy
      brick.alive = false

      if (brick.type === 'splitter') {
        const centerX = brick.x + brick.width / 2
        const centerY = brick.y + brick.height / 2
        const newOnes = spawnSplitterBalls(
          { ...ball, vx, vy },
          centerX,
          centerY,
          [...survivingBalls, ...newBalls.filter(b2 => b2.id !== ball.id), ...spawnedBalls],
          currentNextId
        )
        spawnedBalls.push(...newOnes)
        currentNextId += newOnes.length
      }
    }

    survivingBalls.push({ ...ball, x, y, vx, vy })
  }

  const allBalls = [...survivingBalls, ...spawnedBalls]
  const levelComplete = countDestructible(newBricks) === 0

  return {
    balls: allBalls,
    bricks: newBricks,
    levelComplete,
    gameOver: allBalls.length === 0,
    nextBallId: currentNextId,
  }
}

// ============================================================
// Canvas rendering
// ============================================================

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  splitterPulse: number
): void {
  const { balls, paddle, bricks } = state

  // Clear
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
  bg.addColorStop(0, '#030014')
  bg.addColorStop(1, '#050025')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

  // Subtle grid lines for atmosphere
  ctx.strokeStyle = 'rgba(99,102,241,0.04)'
  ctx.lineWidth = 1
  for (let gx = 0; gx <= CANVAS_WIDTH; gx += 40) {
    ctx.beginPath()
    ctx.moveTo(gx, HUD_HEIGHT)
    ctx.lineTo(gx, CANVAS_HEIGHT)
    ctx.stroke()
  }
  for (let gy = HUD_HEIGHT; gy <= CANVAS_HEIGHT; gy += 40) {
    ctx.beginPath()
    ctx.moveTo(0, gy)
    ctx.lineTo(CANVAS_WIDTH, gy)
    ctx.stroke()
  }

  // Draw bricks
  for (const brick of bricks) {
    if (!brick.alive) continue
    drawBrick(ctx, brick, splitterPulse)
  }

  // Draw paddle
  drawPaddle(ctx, paddle)

  // Draw balls
  for (const ball of balls) {
    drawBall(ctx, ball)
  }

  // HUD separator line
  ctx.strokeStyle = COLORS.hudBorder
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, HUD_HEIGHT)
  ctx.lineTo(CANVAS_WIDTH, HUD_HEIGHT)
  ctx.stroke()
}

function drawBrick(ctx: CanvasRenderingContext2D, brick: Brick, pulse: number): void {
  const { x, y, width, height, type } = brick

  ctx.save()

  if (type === 'normal') {
    // Fill
    const grad = ctx.createLinearGradient(x, y, x, y + height)
    grad.addColorStop(0, '#2a4f7c')
    grad.addColorStop(1, '#1E3A5F')
    ctx.fillStyle = grad
    ctx.fillRect(x, y, width, height)

    // Border
    ctx.strokeStyle = 'rgba(99,162,255,0.3)'
    ctx.lineWidth = 1
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)

    // Shine
    ctx.fillStyle = 'rgba(255,255,255,0.05)'
    ctx.fillRect(x + 2, y + 2, width - 4, 3)

  } else if (type === 'indestructible') {
    // Base fill
    ctx.fillStyle = COLORS.brickIndestructible
    ctx.fillRect(x, y, width, height)

    // Hatching
    ctx.strokeStyle = 'rgba(200,200,200,0.08)'
    ctx.lineWidth = 1
    for (let i = -height; i < width; i += 8) {
      ctx.beginPath()
      ctx.moveTo(x + i, y)
      ctx.lineTo(x + i + height, y + height)
      ctx.stroke()
    }

    // Border
    ctx.strokeStyle = 'rgba(150,150,150,0.4)'
    ctx.lineWidth = 1
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)

    // Lock icon
    ctx.font = `${height - 4}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(200,200,200,0.5)'
    ctx.fillText('🔒', x + width / 2, y + height / 2)

  } else if (type === 'splitter') {
    // Pulsing amber fill
    const alpha = 0.7 + 0.3 * pulse
    ctx.fillStyle = `rgba(217,119,6,${alpha})`
    ctx.fillRect(x, y, width, height)

    // Glow
    const glowSize = 4 + 4 * pulse
    ctx.shadowColor = '#D97706'
    ctx.shadowBlur = glowSize

    // Border
    ctx.strokeStyle = `rgba(251,191,36,${0.6 + 0.4 * pulse})`
    ctx.lineWidth = 1.5
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)

    ctx.shadowBlur = 0

    // Split symbol
    ctx.font = `${height - 2}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    ctx.fillText('⊕', x + width / 2, y + height / 2)
  }

  ctx.restore()
}

function drawPaddle(ctx: CanvasRenderingContext2D, paddle: Paddle): void {
  ctx.save()

  // Glow
  ctx.shadowColor = '#7C3AED'
  ctx.shadowBlur = 20

  const grad = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height)
  grad.addColorStop(0, '#9D5FF5')
  grad.addColorStop(1, '#6D28D9')
  ctx.fillStyle = grad

  // Rounded rect
  const r = paddle.height / 2
  ctx.beginPath()
  ctx.moveTo(paddle.x + r, paddle.y)
  ctx.lineTo(paddle.x + paddle.width - r, paddle.y)
  ctx.arcTo(paddle.x + paddle.width, paddle.y, paddle.x + paddle.width, paddle.y + paddle.height, r)
  ctx.lineTo(paddle.x + r, paddle.y + paddle.height)
  ctx.arcTo(paddle.x, paddle.y + paddle.height, paddle.x, paddle.y, r)
  ctx.closePath()
  ctx.fill()

  // Shine
  ctx.fillStyle = 'rgba(255,255,255,0.15)'
  ctx.fillRect(paddle.x + 4, paddle.y + 2, paddle.width - 8, 3)

  ctx.restore()
}

function drawBall(ctx: CanvasRenderingContext2D, ball: Ball): void {
  ctx.save()

  ctx.shadowColor = '#E0E7FF'
  ctx.shadowBlur = 16

  const grad = ctx.createRadialGradient(
    ball.x - ball.radius * 0.3,
    ball.y - ball.radius * 0.3,
    ball.radius * 0.1,
    ball.x,
    ball.y,
    ball.radius
  )
  grad.addColorStop(0, '#FFFFFF')
  grad.addColorStop(0.6, '#E0E7FF')
  grad.addColorStop(1, '#A5B4FC')

  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}
