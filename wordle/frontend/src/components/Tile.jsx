/**
 * Tile – a single letter cell on the game board.
 *
 * The flip animation works by:
 *  - Rotating the tile to 90° (disappears) at the halfway point
 *  - The colour class is already applied, so when it rotates back it shows colour
 *
 * Props:
 *   letter    string  – the letter (or empty)
 *   state     'empty'|'filled'|'correct'|'present'|'absent'
 *   revealed  bool    – triggers the flip animation
 *   delay     number  – stagger delay in ms
 *   bounce    bool    – win bounce animation
 *   bounceDelay number – stagger delay for bounce
 */
import styles from './Tile.module.css'

const STATE_CLASS = {
  empty:   styles.empty,
  filled:  styles.filled,
  correct: styles.correct,
  present: styles.present,
  absent:  styles.red,
  red:     styles.red,
}

export default function Tile({
  letter = '',
  state = 'empty',
  revealed = false,
  delay = 0,
  bounce = false,
  bounceDelay = 0,
}) {
  const classes = [
    styles.tile,
    STATE_CLASS[state] || styles.empty,
    revealed ? styles.reveal : '',
    bounce   ? styles.bounce : '',
    letter && state === 'filled' ? styles.pop : '',
  ].filter(Boolean).join(' ')

  const style = {}
  if (revealed) style.animationDelay = `${delay}ms`
  if (bounce)   style.animationDelay = `${bounceDelay}ms`

  return (
    <div
      className={classes}
      style={style}
      aria-label={letter ? `${letter}, ${state}` : 'empty'}
      role="cell"
    >
      {letter}
    </div>
  )
}
