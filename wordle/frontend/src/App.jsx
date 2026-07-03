/**
 * App – root component.
 * Wires together the game hook, board, keyboard, header, and modals.
 */
import { useState, useEffect } from 'react'
import useWordle from './hooks/useWordle'
import useTimer  from './hooks/useTimer'
import { getStats } from './services/storage'

import Header     from './components/Header'
import Board      from './components/Board'
import Keyboard   from './components/Keyboard'
import Toast      from './components/Toast'
import GameOver   from './components/GameOver'
import StatsModal from './components/StatsModal'
import Confetti   from './components/Confetti'

import styles from './App.module.css'

export default function App() {
  // ── Dark mode ─────────────────────────────────────────────────────────────
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('wordle_dark')
    if (saved !== null) return saved === 'true'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    localStorage.setItem('wordle_dark', String(darkMode))
  }, [darkMode])

  // ── Stats modal ───────────────────────────────────────────────────────────
  const [showStats, setShowStats] = useState(false)
  const [stats, setStats]         = useState(getStats)
  function openStats() { setStats(getStats()); setShowStats(true) }

  // ── Game hook ─────────────────────────────────────────────────────────────
  const {
    guesses, status, secretWord, mode,
    currentInput, loading,
    letterStates, toasts,
    shakeRow, bounceRow, revealRow,
    startGame, typeLetter, deleteLetter, submitGuess, share,
    WORD_LENGTH, MAX_GUESSES,
  } = useWordle('practice')

  // ── Timer (runs while game is active) ─────────────────────────────────────
  const timer = useTimer(status === 'playing')

  // ── Game-over overlay – delay so animations finish first ─────────────────
  const [showGameOver, setShowGameOver] = useState(false)
  useEffect(() => {
    if (status === 'won' || status === 'lost') {
      const t = setTimeout(() => {
        setShowGameOver(true)
        setStats(getStats())
      }, 2000)
      return () => clearTimeout(t)
    } else {
      setShowGameOver(false)
    }
  }, [status])

  function handleNewGame(newMode) {
    setShowGameOver(false)
    startGame(newMode)
  }

  return (
    <div className={styles.app}>
      <Header
        darkMode={darkMode}
        onToggleDark={() => setDarkMode(d => !d)}
        timer={status === 'playing' ? timer : null}
        onShowStats={openStats}
        mode={mode}
      />

      {/* Full-screen spinner only while the very first game loads */}
      {loading && (
        <div className={styles.loader} aria-label="Loading game">
          <div className={styles.spinner} />
          <p>Starting game…</p>
        </div>
      )}

      {/* Main game area – shown once a game is active */}
      {status !== 'idle' && (
        <>
          <main className={styles.main}>
            <Board
              guesses={guesses}
              currentInput={currentInput}
              maxGuesses={MAX_GUESSES}
              wordLength={WORD_LENGTH}
              shakeRow={shakeRow}
              bounceRow={bounceRow}
              revealRow={revealRow}
            />
          </main>

          <Keyboard
            onLetter={typeLetter}
            onEnter={submitGuess}
            onDelete={deleteLetter}
            letterStates={letterStates}
          />

          {/* Practice / Daily mode switcher */}
          <div className={styles.modeBar}>
            <button
              className={`${styles.modeBtn} ${mode === 'practice' ? styles.modeActive : ''}`}
              onClick={() => handleNewGame('practice')}
            >
              Practice
            </button>
            <button
              className={`${styles.modeBtn} ${mode === 'daily' ? styles.modeActive : ''}`}
              onClick={() => handleNewGame('daily')}
            >
              Daily
            </button>
          </div>
        </>
      )}

      {/* Toast notifications */}
      <Toast toasts={toasts} />

      {/* Confetti explosion on win */}
      <Confetti active={status === 'won'} />

      {/* Win / Lose overlay */}
      {showGameOver && (status === 'won' || status === 'lost') && (
        <GameOver
          status={status}
          secretWord={secretWord}
          guessCount={guesses.length}
          onNewGame={handleNewGame}
          onShare={share}
          mode={mode}
        />
      )}

      {/* Statistics panel */}
      {showStats && (
        <StatsModal stats={stats} onClose={() => setShowStats(false)} />
      )}
    </div>
  )
}
