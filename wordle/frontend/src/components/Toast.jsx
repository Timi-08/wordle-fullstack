/**
 * Toast – notification banner that auto-dismisses.
 */
import styles from './Toast.module.css'

export default function Toast({ toasts }) {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`${styles.toast} ${styles[t.type] || ''}`}>
          {t.message}
        </div>
      ))}
    </div>
  )
}
