import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import './App.css'

function App() {
  const [score, setScore] = useState(0)
  const [clickPower, setClickPower] = useState(1)
  const [autoClickers, setAutoClickers] = useState(0)

  const clickUpgradeCost = 10 * Math.pow(1.5, clickPower - 1)
  const autoClickerCost = 50 * Math.pow(1.2, autoClickers)

  useEffect(() => {
    const interval = setInterval(() => {
      setScore((prevScore) => prevScore + autoClickers)
    }, 1000)

    return () => clearInterval(interval)
  }, [autoClickers])

  const handleClick = () => {
    setScore(score + clickPower)
  }

  const buyClickUpgrade = () => {
    if (score >= clickUpgradeCost) {
      setScore(score - clickUpgradeCost)
      setClickPower(clickPower + 1)
    }
  }

  const buyAutoClicker = () => {
    if (score >= autoClickerCost) {
      setScore(score - autoClickerCost)
      setAutoClickers(autoClickers + 1)
    }
  }

  return (
    <div className="game-container">
      <header>
        <h1>React Clicker</h1>
        <div className="score-display">
          Score: {Math.floor(score)}
        </div>
      </header>

      <main>
        <div className="click-area">
          <button className="main-button" onClick={handleClick}>
            <img src={reactLogo} className="logo react" alt="React logo" />
          </button>
        </div>

        <section className="shop">
          <h2>Shop</h2>
          <div className="upgrades">
            <button
              onClick={buyClickUpgrade}
              disabled={score < clickUpgradeCost}
              className="upgrade-button"
            >
              Upgrade Click (Lvl {clickPower})
              <span className="cost">Cost: {Math.floor(clickUpgradeCost)}</span>
            </button>
            <button
              onClick={buyAutoClicker}
              disabled={score < autoClickerCost}
              className="upgrade-button"
            >
              Buy Auto-Clicker ({autoClickers})
              <span className="cost">Cost: {Math.floor(autoClickerCost)}</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
