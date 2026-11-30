import { useEffect, useRef } from 'react'

const WIDTH = 440
const HEIGHT = 220
const GROUND_Y = HEIGHT - 36
const GRAVITY = 0.78
const JUMP_VELOCITY = -11.6
const PLAYER_SIZE = 22
const PLAYER_X = 40
const BEST_KEY = 'portfolio-game-best'
const BASE_SPEED = 5
const SPEED_GROWTH = 0.0055
const BASE_SPAWN = 46
const MIN_SPAWN = 27
const SPAWN_START = 62
const SPAWN_DECAY = 0.045
const DOUBLE_CHANCE = 0.3
const DOUBLE_GAP = 20

export default function Game({ onExit, t }) {
  const canvasRef = useRef(null)
  const stateRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    canvas.width = WIDTH
    canvas.height = HEIGHT

    let best = 0
    try {
      best = Number(localStorage.getItem(BEST_KEY) || 0)
    } catch {
      best = 0
    }

    const state = {
      playerY: GROUND_Y - PLAYER_SIZE,
      velocity: 0,
      jumping: false,
      obstacles: [],
      spawnTimer: BASE_SPAWN,
      pendingDouble: 0,
      speed: BASE_SPEED,
      score: 0,
      best,
      over: false,
      frame: 0,
    }
    stateRef.current = state

    function reset() {
      state.playerY = GROUND_Y - PLAYER_SIZE
      state.velocity = 0
      state.jumping = false
      state.obstacles = []
      state.spawnTimer = BASE_SPAWN
      state.pendingDouble = 0
      state.speed = BASE_SPEED
      state.score = 0
      state.over = false
      state.frame = 0
    }

    function jump() {
      if (state.over) {
        reset()
        return
      }
      if (!state.jumping) {
        state.jumping = true
        state.velocity = JUMP_VELOCITY
      }
    }

    function onKeyDown(e) {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault()
        jump()
      } else if (e.code === 'Escape') {
        e.preventDefault()
        onExit(Math.floor(state.score))
      }
    }

    function onPointerDown(e) {
      e.preventDefault()
      jump()
    }

    window.addEventListener('keydown', onKeyDown)
    canvas.addEventListener('pointerdown', onPointerDown)

    let raf
    function update() {
      if (state.over) return
      state.frame++
      state.velocity += GRAVITY
      state.playerY += state.velocity
      if (state.playerY >= GROUND_Y - PLAYER_SIZE) {
        state.playerY = GROUND_Y - PLAYER_SIZE
        state.velocity = 0
        state.jumping = false
      }

      if (state.pendingDouble > 0) {
        state.pendingDouble -= 1
        if (state.pendingDouble === 0) {
          const h = 18 + Math.random() * 20
          state.obstacles.push({ x: WIDTH, w: 14 + Math.random() * 12, h })
        }
      }

      state.spawnTimer -= 1
      if (state.spawnTimer <= 0) {
        const h = 20 + Math.random() * 36
        state.obstacles.push({ x: WIDTH, w: 14 + Math.random() * 14, h })
        state.spawnTimer = Math.max(MIN_SPAWN, SPAWN_START - state.frame * SPAWN_DECAY)
        if (state.frame > 220 && state.pendingDouble === 0 && Math.random() < DOUBLE_CHANCE) {
          state.pendingDouble = DOUBLE_GAP
        }
      }

      state.obstacles.forEach((o) => {
        o.x -= state.speed
      })
      state.obstacles = state.obstacles.filter((o) => o.x + o.w > 0)
      state.speed += SPEED_GROWTH
      state.score += 0.14

      const playerBox = { x: PLAYER_X, y: state.playerY, w: PLAYER_SIZE, h: PLAYER_SIZE }
      for (const o of state.obstacles) {
        const obBox = { x: o.x, y: GROUND_Y - o.h, w: o.w, h: o.h }
        if (
          playerBox.x < obBox.x + obBox.w &&
          playerBox.x + playerBox.w > obBox.x &&
          playerBox.y < obBox.y + obBox.h &&
          playerBox.y + playerBox.h > obBox.y
        ) {
          state.over = true
          if (state.score > state.best) {
            state.best = Math.floor(state.score)
            try {
              localStorage.setItem(BEST_KEY, String(state.best))
            } catch {
              // ignore
            }
          }
        }
      }
    }

    function draw() {
      ctx.fillStyle = '#10131C'
      ctx.fillRect(0, 0, WIDTH, HEIGHT)

      ctx.strokeStyle = '#1E2330'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, GROUND_Y + 1)
      ctx.lineTo(WIDTH, GROUND_Y + 1)
      ctx.stroke()

      ctx.fillStyle = '#FFD400'
      ctx.strokeStyle = '#10131C'
      ctx.lineWidth = 2
      ctx.fillRect(PLAYER_X, state.playerY, PLAYER_SIZE, PLAYER_SIZE)
      ctx.strokeRect(PLAYER_X, state.playerY, PLAYER_SIZE, PLAYER_SIZE)

      ctx.fillStyle = '#E5666B'
      state.obstacles.forEach((o) => {
        ctx.fillRect(o.x, GROUND_Y - o.h, o.w, o.h)
      })

      ctx.fillStyle = '#C7CCDA'
      ctx.font = '12px "JetBrains Mono", monospace'
      ctx.textAlign = 'left'
      ctx.fillText(`${t.score} ${Math.floor(state.score)}`, 10, 18)
      ctx.textAlign = 'right'
      ctx.fillText(`${t.best} ${state.best}`, WIDTH - 10, 18)
      ctx.textAlign = 'left'

      if (state.over) {
        ctx.fillStyle = 'rgba(16,19,28,0.82)'
        ctx.fillRect(0, 0, WIDTH, HEIGHT)
        ctx.fillStyle = '#F3F1EA'
        ctx.font = 'bold 16px "JetBrains Mono", monospace'
        ctx.textAlign = 'center'
        ctx.fillText(t.gameOver, WIDTH / 2, HEIGHT / 2 - 10)
        ctx.font = '12px "JetBrains Mono", monospace'
        ctx.fillText(t.restartHint, WIDTH / 2, HEIGHT / 2 + 14)
        ctx.textAlign = 'left'
      }
    }

    function loop() {
      update()
      draw()
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    canvas.focus()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      canvas.removeEventListener('pointerdown', onPointerDown)
    }
  }, [onExit, t])

  return (
    <div className="editor-body terminal-game">
      <canvas ref={canvasRef} className="terminal-game-canvas" tabIndex={0} aria-label={t.controls} />
      <div className="terminal-game-footer">
        <span className="terminal-game-hint">{t.controls}</span>
        <button
          type="button"
          className="terminal-game-quit"
          onClick={() => onExit(Math.floor(stateRef.current?.score ?? 0))}
        >
          {t.quit}
        </button>
      </div>
    </div>
  )
}
