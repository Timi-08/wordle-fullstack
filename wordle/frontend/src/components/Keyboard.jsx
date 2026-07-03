/**
 * Keyboard – on-screen virtual keyboard.
 * Colours update based on letterStates map.
 */
import styles from './Keyboard.module.css'

const ROWS = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L'],
  ['ENTER','Z','X','C','V','B','N','M','⌫'],
]

const STATE_CLASS = {
  correct: styles.correct,
  present: styles.present,
  absent:  styles.red,
  red:     styles.red,
}

export default function Keyboard({ onLetter, onEnter, onDelete, letterStates = {} }) {
  function handleClick(key) {
    if (key === 'ENTER') { onEnter(); return }
    if (key === '⌫')    { onDelete(); return }
    onLetter(key)
  }

  return (
    <div className={styles.keyboard} role="group" aria-label="Virtual keyboard">
      {ROWS.map((row, ri) => (
        <div key={ri} className={styles.row}>
          {ri === 1 && <div className={styles.spacer} />}
          {row.map(key => {
            const colorState = letterStates[key]
            const keyClass = [
              styles.key,
              key === 'ENTER' || key === '⌫' ? styles.wide : '',
              colorState ? STATE_CLASS[colorState] : '',
            ].filter(Boolean).join(' ')

            return (
              <button
                key={key}
                className={keyClass}
                onClick={() => handleClick(key)}
                aria-label={key === '⌫' ? 'Delete' : key}
                aria-pressed={!!colorState}
              >
                {key}
              </button>
            )
          })}
          {ri === 1 && <div className={styles.spacer} />}
        </div>
      ))}
    </div>
  )
}
