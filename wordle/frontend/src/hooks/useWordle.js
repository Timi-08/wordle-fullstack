/**
 * useWordle – central game state hook.
 *
 * Manages:
 *  • API calls (new game, guess submission)
 *  • Current input row
 *  • Animation triggers (flip, bounce, shake)
 *  • Statistics persistence
 *  • Toast queue
 */
import { useState, useCallback, useEffect, useRef } from 'react'
import { newGame as apiNewGame, submitGuess as apiSubmitGuess } from '../services/api'
import { recordResult, saveGameHistory, buildShareText } from '../services/storage'

const WORD_LENGTH = 5
const MAX_GUESSES = 6

// How long the full flip animation takes for all 5 tiles (stagger 80ms each + 400ms duration)
const FLIP_DURATION = WORD_LENGTH * 80 + 400

export default function useWordle(initialMode = 'practice') {
  // ── Game data ────────────────────────────────────────────────────────────
  const [gameId, setGameId]         = useState(null)
  const [guesses, setGuesses]       = useState([])   // [{guess, feedback}]
  const [status, setStatus]         = useState('idle')
  const [secretWord, setSecretWord] = useState(null)
  const [mode, setMode]             = useState(initialMode)

  // ── Input state ──────────────────────────────────────────────────────────
  const [currentInput, setCurrentInput] = useState('')

  // ── UI flags ─────────────────────────────────────────────────────────────
  const [isSubmitting, setIsSubmitting] = useState(false) // API in-flight
  const [isAnimating, setIsAnimating]   = useState(false) // flip playing
  const [shakeRow, setShakeRow]         = useState(false)
  const [bounceRow, setBounceRow]       = useState(-1)
  const [revealRow, setRevealRow]       = useState(-1)
  const [toasts, setToasts]             = useState([])
  const toastId                          = useRef(0)

  // ── Keyboard colour map ──────────────────────────────────────────────────
  const [letterStates, setLetterStates] = useState({})

  // ── Toast helpers ────────────────────────────────────────────────────────
  const addToast = useCallback((message, type = 'info', duration = 2200) => {
    const id = ++toastId.current
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])

  // ── Update keyboard colours ───────────────────────────────────────────────
  const updateLetterStates = useCallback((guess, feedback) => {
    const PRIORITY = { green: 3, yellow: 2, red: 1, gray: 1 }
    setLetterStates(prev => {
      const next = { ...prev }
      guess.split('').forEach((letter, i) => {
        const color = feedback[i]
        if ((PRIORITY[color] || 0) > (PRIORITY[next[letter]] || 0)) {
          next[letter] = color
        }
      })
      return next
    })
  }, [])

  // ── Start / reset a game ─────────────────────────────────────────────────
  const startGame = useCallback(async (gameMode = mode) => {
    setIsSubmitting(true)
    setIsAnimating(false)
    setGuesses([])
    setCurrentInput('')
    setLetterStates({})
    setStatus('idle')
    setSecretWord(null)
    setShakeRow(false)
    setBounceRow(-1)
    setRevealRow(-1)

    try {
      const data = await apiNewGame(gameMode)
      setGameId(data.gameId)
      setMode(gameMode)
      setStatus('playing')
    } catch {
      addToast('Could not connect to server – is the backend running?', 'error', 6000)
    } finally {
      setIsSubmitting(false)
    }
  }, [mode, addToast])

  // Auto-start on mount
  useEffect(() => { startGame() }, []) // eslint-disable-line

  // ── Submit a guess ───────────────────────────────────────────────────────
  const submitGuess = useCallback(async () => {
    // Block if game not active, API call in progress, or animation playing
    if (status !== 'playing' || isSubmitting || isAnimating) return

    if (currentInput.length !== WORD_LENGTH) {
      addToast('Not enough letters', 'warning', 1500)
      setShakeRow(true)
      setTimeout(() => setShakeRow(false), 650)
      return
    }

    if (guesses.length >= MAX_GUESSES) {
      addToast('No more guesses left.', 'warning', 1500)
      return
    }

    setIsSubmitting(true)

    try {
      const result = await apiSubmitGuess(gameId, currentInput)
      const feedback = (result.feedback ?? result.result ?? []).map(color => color === 'gray' ? 'red' : color)

      // 1. Immediately commit the guess with its feedback so the board renders it
      const newGuess  = { guess: result.guess, feedback }
      const newGuesses = [...guesses, newGuess]
      const rowIndex   = newGuesses.length - 1

      setGuesses(newGuesses)
      setCurrentInput('')
      setIsSubmitting(false)

      // 2. Start flip animation
      setIsAnimating(true)
      setRevealRow(rowIndex)

      // 3. After flip: update keyboard, set game status, trigger win effects
      setTimeout(() => {
        setRevealRow(-1)
        setIsAnimating(false)
        updateLetterStates(result.guess, feedback)
        setStatus(result.status)

        if (result.status === 'won') {
          setSecretWord(result.secretWord)
          // Stagger bounce start slightly after flip ends
          setTimeout(() => {
            setBounceRow(rowIndex)
            setTimeout(() => setBounceRow(-1), 1200)
          }, 50)
          addToast(WIN_MESSAGES[rowIndex] ?? 'Genius! 🧠', 'success', 2500)
          recordResult({ won: true, guessCount: newGuesses.length })
          saveGameHistory({ guesses: newGuesses, won: true, mode })
        } else if (result.status === 'lost') {
          setSecretWord(result.secretWord)
          addToast(`The word was ${result.secretWord}`, 'error', 5000)
          recordResult({ won: false, guessCount: newGuesses.length })
          saveGameHistory({ guesses: newGuesses, won: false, mode })
        }
      }, FLIP_DURATION)

    } catch (err) {
      const msg = err?.response?.data?.error || 'Something went wrong.'
      addToast(msg, 'error', 2000)
      setShakeRow(true)
      setTimeout(() => setShakeRow(false), 650)
      setIsSubmitting(false)
    }
  }, [status, isSubmitting, isAnimating, currentInput, gameId, guesses, mode, addToast, updateLetterStates])

  // ── Type a letter ────────────────────────────────────────────────────────
  const typeLetter = useCallback((letter) => {
    if (status !== 'playing' || isSubmitting || isAnimating || guesses.length >= MAX_GUESSES) return
    setCurrentInput(prev => prev.length >= WORD_LENGTH ? prev : prev + letter.toUpperCase())
  }, [status, isSubmitting, isAnimating, guesses.length])

  // ── Delete last letter ───────────────────────────────────────────────────
  const deleteLetter = useCallback(() => {
    if (status !== 'playing' || isSubmitting || isAnimating || guesses.length >= MAX_GUESSES) return
    setCurrentInput(prev => prev.slice(0, -1))
  }, [status, isSubmitting, isAnimating, guesses.length])

  // ── Physical keyboard listener ───────────────────────────────────────────
  useEffect(() => {
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Enter')     { submitGuess(); return }
      if (e.key === 'Backspace') { deleteLetter(); return }
      if (/^[a-zA-Z]$/.test(e.key)) { typeLetter(e.key) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [submitGuess, deleteLetter, typeLetter])

  // ── Share emoji grid ─────────────────────────────────────────────────────
  const share = useCallback(() => {
    const text = buildShareText(guesses, status === 'won', mode)
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text)
        .then(() => addToast('Copied to clipboard! 📋', 'success'))
        .catch(() => addToast('Could not copy to clipboard.', 'error'))
    } else {
      addToast('Clipboard not available.', 'error')
    }
  }, [guesses, status, mode, addToast])

  return {
    // State
    gameId, guesses, status, secretWord, mode,
    currentInput,
    loading: isSubmitting && status === 'idle', // only show full-screen loader on start
    isSubmitting, isAnimating,
    letterStates, toasts,
    shakeRow, bounceRow, revealRow,
    // Actions
    startGame, typeLetter, deleteLetter, submitGuess, share,
    WORD_LENGTH, MAX_GUESSES,
  }
}

const WIN_MESSAGES = [
  'Genius! 🧠',
  'Magnificent! ✨',
  'Impressive! 💪',
  'Splendid! 🌟',
  'Great! 👏',
  'Phew! 😅',
]
