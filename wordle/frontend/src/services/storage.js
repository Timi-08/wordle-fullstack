/**
 * Persist and retrieve player statistics in localStorage.
 *
 * Schema:
 * {
 *   gamesPlayed: number,
 *   gamesWon:    number,
 *   currentStreak: number,
 *   bestStreak:    number,
 *   distribution:  { 1:n, 2:n, 3:n, 4:n, 5:n, 6:n }  – guess counts on wins
 * }
 */

const STATS_KEY = 'wordle_stats'
const HISTORY_KEY = 'wordle_history'

const DEFAULT_STATS = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  bestStreak: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
}

export function getStats() {
  try {
    const raw = localStorage.getItem(STATS_KEY)
    if (!raw) return { ...DEFAULT_STATS }
    return { ...DEFAULT_STATS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULT_STATS }
  }
}

export function recordResult({ won, guessCount }) {
  const stats = getStats()
  stats.gamesPlayed += 1
  if (won) {
    stats.gamesWon += 1
    stats.currentStreak += 1
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak)
    const key = String(guessCount)
    stats.distribution[key] = (stats.distribution[key] || 0) + 1
  } else {
    stats.currentStreak = 0
  }
  localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  return stats
}

/** Push a completed game snapshot into history. */
export function saveGameHistory(gameSnapshot) {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const history = raw ? JSON.parse(raw) : []
    history.unshift(gameSnapshot)
    // Keep last 50 games
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)))
  } catch { /* ignore storage errors */ }
}

export function getGameHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

/** Build the emoji share string (e.g. for clipboard). */
export function buildShareText(guesses, won, mode) {
  const emojiMap = { green: '🟩', yellow: '🟨', gray: '⬛' }
  const rows = guesses.map(g =>
    g.feedback.map(c => emojiMap[c] || '⬛').join('')
  )
  const result = won ? `${guesses.length}/6` : 'X/6'
  const label = mode === 'daily' ? 'Wordle (Daily)' : 'Wordle (Practice)'
  return `${label} ${result}\n\n${rows.join('\n')}`
}
