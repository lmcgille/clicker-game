import { useState, useEffect, useCallback, useReducer } from 'react'
import reactLogo from './assets/react.svg'
import './App.css'

const BEST_SCORE_KEY = 'clicker-best-score'

function readBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY)
    if (raw == null) return 0
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0
  } catch {
    return 0
  }
}

function writeBestScore(value: number) {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(Math.floor(value)))
  } catch {
    /* ignore quota / private mode */
  }
}

type HomeProps = {
  bestScore: number
  onPlay: () => void
}

function Home({ bestScore, onPlay }: HomeProps) {
  return (
    <div className="home">
      <div className="home-card">
        <p className="home-eyebrow">Idle incremental</p>
        <h1 className="home-title">React Clicker</h1>
        <p className="home-lead">
          Tap the logo, buy upgrades, and let auto-clickers rack up points while you
          grab coffee.
        </p>
        {bestScore > 0 && (
          <p className="home-best">
            Best score: <strong>{bestScore.toLocaleString()}</strong>
          </p>
        )}
        <button type="button" className="home-play" onClick={onPlay}>
          Play
        </button>
      </div>
    </div>
  )
}

type GameState = {
  score: number
  clickPower: number
  autoClickers: number
}

const initialGameState: GameState = {
  score: 0,
  clickPower: 1,
  autoClickers: 0,
}

type GameAction =
  | { type: 'click' }
  | { type: 'buyClickUpgrade' }
  | { type: 'buyAutoClicker' }
  | { type: 'tick' }

function clickUpgradeCost(power: number) {
  return 10 * Math.pow(1.5, power - 1)
}

function autoClickerCost(count: number) {
  return 50 * Math.pow(1.2, count)
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'click':
      return { ...state, score: state.score + state.clickPower }
    case 'buyClickUpgrade': {
      const cost = clickUpgradeCost(state.clickPower)
      if (state.score < cost) return state
      return {
        ...state,
        score: state.score - cost,
        clickPower: state.clickPower + 1,
      }
    }
    case 'buyAutoClicker': {
      const cost = autoClickerCost(state.autoClickers)
      if (state.score < cost) return state
      return {
        ...state,
        score: state.score - cost,
        autoClickers: state.autoClickers + 1,
      }
    }
    case 'tick':
      return { ...state, score: state.score + state.autoClickers }
    default:
      return state
  }
}

type GameProps = {
  onHome: () => void
  onScorePeak: (score: number) => void
}

function Game({ onHome, onScorePeak }: GameProps) {
  const [state, dispatch] = useReducer(gameReducer, initialGameState)
  const { score, clickPower, autoClickers } = state

  const nextClickCost = clickUpgradeCost(clickPower)
  const nextAutoCost = autoClickerCost(autoClickers)

  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'tick' })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    onScorePeak(score)
  }, [score, onScorePeak])

  const handleClick = useCallback(() => {
    dispatch({ type: 'click' })
  }, [])

  const buyClickUpgrade = useCallback(() => {
    dispatch({ type: 'buyClickUpgrade' })
  }, [])

  const buyAutoClicker = useCallback(() => {
    dispatch({ type: 'buyAutoClicker' })
  }, [])

  return (
    <div className="game-container">
      <header className="game-header">
        <button type="button" className="text-link" onClick={onHome}>
          ← Home
        </button>
        <h1 className="game-heading">React Clicker</h1>
        <div className="score-display">Score: {Math.floor(score)}</div>
      </header>

      <main>
        <div className="click-area">
          <button type="button" className="main-button" onClick={handleClick}>
            <img src={reactLogo} className="logo react" alt="" />
            <span className="sr-only">Click to earn points</span>
          </button>
        </div>

        <section className="shop">
          <h2>Shop</h2>
          <div className="upgrades">
            <button
              type="button"
              onClick={buyClickUpgrade}
              disabled={score < nextClickCost}
              className="upgrade-button"
            >
              Upgrade Click (Lvl {clickPower})
              <span className="cost">Cost: {Math.floor(nextClickCost)}</span>
            </button>
            <button
              type="button"
              onClick={buyAutoClicker}
              disabled={score < nextAutoCost}
              className="upgrade-button"
            >
              Buy Auto-Clicker ({autoClickers})
              <span className="cost">Cost: {Math.floor(nextAutoCost)}</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

function App() {
  const [screen, setScreen] = useState<'home' | 'game'>('home')
  const [gameKey, setGameKey] = useState(0)
  const [bestScore, setBestScore] = useState(readBestScore)

  const handlePlay = useCallback(() => {
    setGameKey((k) => k + 1)
    setScreen('game')
  }, [])

  const handleScorePeak = useCallback((score: number) => {
    setBestScore((prev) => {
      const next = Math.max(prev, Math.floor(score))
      if (next > prev) writeBestScore(next)
      return next
    })
  }, [])

  if (screen === 'home') {
    return <Home bestScore={bestScore} onPlay={handlePlay} />
  }

  return (
    <Game
      key={gameKey}
      onHome={() => setScreen('home')}
      onScorePeak={handleScorePeak}
    />
  )
}

export default App
