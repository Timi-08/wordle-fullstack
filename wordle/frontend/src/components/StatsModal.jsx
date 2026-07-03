/**
 * StatsModal – shows win/loss/streak statistics and guess distribution.
 */
import { useEffect } from 'react'
import styles from './StatsModal.module.css'

export default function StatsModal({ stats, onClose }) {
  // Close on Escape
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const winPct = stats.gamesPlayed > 0
    ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
    : 0

  const maxDist = Math.max(...Object.values(stats.distribution), 1)

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-label="Statistics">
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.close} onClick={onClose} aria-label="Close statistics">✕</button>
        <h2 className={styles.title}>Statistics</h2>

        {/* Summary row */}
        <div className={styles.summary}>
          {[
            { label: 'Played',  value: stats.gamesPlayed },
            { label: 'Win %',   value: winPct },
            { label: 'Streak',  value: stats.currentStreak },
            { label: 'Best',    value: stats.bestStreak },
          ].map(({ label, value }) => (
            <div key={label} className={styles.stat}>
              <span className={styles.statVal}>{value}</span>
              <span className={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>

        {/* Guess distribution */}
        <h3 className={styles.distTitle}>Guess Distribution</h3>
        <div className={styles.distribution}>
          {[1,2,3,4,5,6].map(n => {
            const count = stats.distribution[n] || 0
            const pct = Math.max(Math.round((count / maxDist) * 100), count > 0 ? 8 : 5)
            return (
              <div key={n} className={styles.distRow}>
                <span className={styles.distNum}>{n}</span>
                <div className={styles.barWrap}>
                  <div
                    className={`${styles.bar} ${count > 0 ? styles.barFilled : ''}`}
                    style={{ width: `${pct}%` }}
                  >
                    {count > 0 && <span>{count}</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
