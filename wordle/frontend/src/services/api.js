/**
 * Wordle API client.
 * All requests go through the Vite proxy (/api → http://localhost:5000).
 */
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
})

/**
 * Start a new game.
 * @param {'practice'|'daily'} mode
 */
export async function newGame(mode = 'practice') {
  const { data } = await api.get('/new-game', { params: { mode } })
  return data
}

/**
 * Submit a guess.
 * @param {number} gameId
 * @param {string} guess  – 5-letter word
 */
export async function submitGuess(gameId, guess) {
  const { data } = await api.post('/guess', { gameId, guess })
  return data
}

/**
 * Fetch an existing game's full state.
 * @param {number} gameId
 */
export async function getGame(gameId) {
  const { data } = await api.get(`/game/${gameId}`)
  return data
}
