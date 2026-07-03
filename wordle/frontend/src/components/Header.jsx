/**
 * Header – top bar with title, dark mode toggle, timer, and settings.
 */
import styles from './Header.module.css'

export default function Header({ darkMode, onToggleDark, timer, onShowStats, mode }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          className={styles.iconBtn}
          onClick={onShowStats}
          aria-label="Statistics"
          title="Statistics"
        >
          <i class="ri-bar-chart-box-line"></i>
        </button>
      </div>

      <div className={styles.center}>
        <h1 className={styles.title}>Wordle</h1>
        {mode === 'daily' && (
          <span className={styles.badge}>Daily</span>
        )}
      </div>

      <div className={styles.right}>
        {timer && (
          <span className={styles.timer} aria-label="Elapsed time">
           <i class="ri-time-line"></i>{timer}
          </span>
        )}
        <button
          className={styles.iconBtn}
          onClick={onToggleDark}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <i class="ri-sun-line"></i> : <i class="ri-moon-line"></i>}
        </button>
      </div>
    </header>
  )
}
