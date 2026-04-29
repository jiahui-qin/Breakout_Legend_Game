# 🎮 Breakout Legend

> A classic brick-breaker game reimagined with a cosmic aesthetic — powered by **EdgeOne Pages** Edge Functions and KV Storage.

**🔗 Live Demo:** [https://breakout-legend-vztfdddj.edgeone.cool](https://breakout-legend-vztfdddj.edgeone.cool)

---

## ✨ Features

- **10 handcrafted levels** with progressively increasing difficulty
- **3 brick types** — Normal, Indestructible, and Splitter (spawns 2 extra balls at 45°)
- **Up to 8 simultaneous balls** on screen
- **Shrinking paddle** — gets narrower every level from Level 3 onwards
- **Speed scaling** — ball speed ramps up from 1.0× to 1.5× by the final level
- **Global leaderboard** — powered by EdgeOne Pages Edge Functions + KV Storage
- **Dual controls** — mouse tracking or keyboard (← →) to move the paddle
- **Cinematic visuals** — starfield particle background, glass-morphism UI, glowing paddle and ball
- **Fully serverless** — zero backend servers, pure edge computing

---

## 🖼️ Screenshots

| Start Screen | In Game | Leaderboard |
|:---:|:---:|:---:|
| ![Start](./docs/screenshot-start.png) | ![Game](./docs/screenshot-game.png) | ![Board](./docs/screenshot-board.png) |

> *Screenshots are illustrative. Deploy and play to see the real thing!*

---

## 🕹️ How to Play

| Action | Control |
|--------|---------|
| Move paddle | Mouse movement **or** ← → arrow keys |
| Pause / Resume | `P` key or click the pause button |
| Start | Click **PLAY** on the start screen |
| Submit score | Enter your name after clearing all 10 levels |

### Brick Guide

| Brick | Symbol | Behaviour |
|-------|--------|-----------|
| Normal | Blue | Destroyed in one hit |
| Indestructible | Grey 🔒 | Bounces ball, cannot be destroyed |
| Splitter | Amber ⊕ | Destroyed on hit — spawns 2 balls at ±45° |

### Level Overview

| # | Theme | Speed | Notable Feature |
|---|-------|-------|----------------|
| 1 | Tutorial | 1.0× | Sparse rows, easy warm-up |
| 2 | Splitter Intro | 1.0× | First encounter with splitter bricks |
| 3 | Checkerboard | 1.1× | Corner indestructibles, checkerboard gaps |
| 4 | Diamond | 1.1× | Diamond formation with indestructible core |
| 5 | Fortress | 1.2× | Full indestructible border wall |
| 6 | Maze | 1.2× | Corridor maze requiring precise aim |
| 7 | Cross | 1.3× | Cross pattern + scattered chaos |
| 8 | Chaos | 1.3× | Fully random dense layout |
| 9 | Near-Solid | 1.4× | Almost full grid, high density |
| 10 | Final Gauntlet | **1.5×** | Full indestructible perimeter + maximum density |

---

## 🏗️ Architecture

```
breakout-legend/
├── src/
│   ├── game/
│   │   ├── constants.ts       # Canvas, brick, ball, paddle constants
│   │   ├── types.ts           # TypeScript type definitions
│   │   ├── engine.ts          # Physics engine + Canvas 2D renderer
│   │   └── levels.ts          # 10 level grid definitions
│   ├── components/
│   │   ├── GameCanvas.tsx     # Main game canvas + game loop (rAF)
│   │   ├── HUD.tsx            # In-game heads-up display
│   │   ├── StartScreen.tsx    # Title / start screen
│   │   ├── PauseOverlay.tsx   # Pause menu overlay
│   │   ├── GameOverScreen.tsx # Game over screen
│   │   ├── VictoryScreen.tsx  # Victory + score submission
│   │   ├── Leaderboard.tsx    # Global leaderboard display
│   │   ├── StarfieldBackground.tsx  # Animated particle starfield
│   │   └── GlassCard.tsx      # Reusable glass-morphism card
│   ├── hooks/
│   │   └── useGameState.ts    # Game state machine (useReducer)
│   └── App.tsx                # Root component + phase routing
├── edge-functions/
│   └── api/
│       ├── leaderboard.js     # GET / POST leaderboard (KV storage)
│       └── health.js          # Health check endpoint
├── edgeone.json               # EdgeOne Pages deployment config
└── vite.config.ts
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 + TypeScript 5.6 |
| Build Tool | Vite 5.4 |
| Styling | Tailwind CSS 3.4 + inline Canvas styles |
| Game Rendering | HTML5 Canvas 2D (no game engine dependency) |
| State Management | React `useReducer` + `useRef` (zero external deps) |
| Backend API | EdgeOne Pages Edge Functions |
| Data Storage | EdgeOne Pages KV Storage |
| Deployment | Tencent EdgeOne Pages (global CDN) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Local Development

```bash
# Clone the repository
git clone https://github.com/jiahui-qin/Breakout_Legend_Game.git
cd Breakout_Legend_Game

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> **Note:** The leaderboard API (`/api/leaderboard`) requires EdgeOne Pages Edge Functions. In local dev, API calls will fail gracefully — the game is fully playable without a working leaderboard.

### Build for Production

```bash
npm run build
# Output goes to /dist
```

---

## ☁️ Deploy to EdgeOne Pages

This project is pre-configured for [EdgeOne Pages](https://edgeone.ai/pages).

### 1. Install EdgeOne CLI

```bash
npm install -g edgeone
```

### 2. Login (China region)

```bash
edgeone login --site china
```

### 3. Deploy

```bash
edgeone pages deploy -n "breakout-legend"
```

### 4. Enable KV Storage (for leaderboard)

After first deployment, set up KV in the [EdgeOne Pages Console](https://console.cloud.tencent.com/edgeone/pages):

1. Go to your project → **Settings** → **KV Storage**
2. Create a KV namespace: `breakout-leaderboard`
3. Bind it to your project with variable name: `BREAKOUT_KV`
4. Redeploy (or trigger a new deployment)

The leaderboard Edge Function reads and writes to `BREAKOUT_KV` automatically.

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/leaderboard` | Fetch top 10 scores |
| `POST` | `/api/leaderboard` | Submit a new score `{ name, time }` |
| `GET` | `/api/health` | Service health check |

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| Background | `#030014` | Deep space dark |
| Paddle | `#7C3AED` → `#6D28D9` | Purple gradient |
| Ball | `#E0E7FF` | Soft white glow |
| Normal Brick | `#1E3A5F` → `#2a4f7c` | Blue gradient |
| Indestructible Brick | `#374151` | Cool grey |
| Splitter Brick | `#D97706` | Pulsing amber |
| Accent | `#6366F1` | Indigo — HUD, borders |
| Danger | `#EF4444` | Lives warning |
| Victory | `#F59E0B` | Gold — win state |

---

## 🔧 Game Constants

| Constant | Value | Description |
|----------|-------|-------------|
| Canvas | 800 × 600 | Fixed game area |
| HUD Height | 60 px | Top info strip |
| Brick Grid | 12 × 8 | Columns × rows |
| Brick Size | 60 × 20 px | Width × height |
| Ball Radius | 7 px | |
| Ball Base Speed | vx=3, vy=−3 | Per-frame pixels |
| Paddle Base Width | 100 px | Shrinks by 5px/level from Level 3 |
| Paddle Min Width | 60 px | Hard floor |
| Max Balls | 8 | Hard cap for splitter spawning |

---

## 🏆 Leaderboard Logic

- Scores are sorted **ascending by completion time** (fastest wins)
- Top **50 entries** are persisted in EdgeOne KV
- Top **10 entries** are displayed in-game
- Player's rank is returned immediately on score submission
- Names are sanitised (HTML tags stripped, max 20 characters)

---

## 📄 License

MIT © 2026 [jiahui-qin](https://github.com/jiahui-qin)

---

<div align="center">
  <sub>POWERED BY <a href="https://edgeone.ai/pages">EDGEONE PAGES</a></sub>
</div>
