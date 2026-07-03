/**
 * Board – the 6×5 grid of Wordle tiles.
 *
 * Rendering logic per row:
 *   r < guesses.length   → submitted (shows feedback colours)
 *   r === guesses.length → current input row
 *   r > guesses.length   → empty future row
 */
import Tile from './Tile'
import styles from './Board.module.css'

const FEEDBACK_TO_STATE = {
  green:  'correct',
  yellow: 'present',
  gray:   'red',
  red:    'red',
}

export default function Board({
  guesses,
  currentInput,
  maxGuesses,
  wordLength,
  shakeRow,   // bool – shake the current input row
  bounceRow,  // number – row index to bounce (-1 = none)
  revealRow,  // number – row index currently flipping (-1 = none)
}) {
  const rows = []

  for (let r = 0; r < maxGuesses; r++) {
    const submitted   = r < guesses.length
    const isCurrent   = r === guesses.length
    const isRevealing = r === revealRow
    const isBouncing  = r === bounceRow

    const tiles = []

    for (let c = 0; c < wordLength; c++) {
      let letter = ''
      let state  = 'empty'

      if (submitted) {
        letter = guesses[r].guess[c] || ''
        state  = FEEDBACK_TO_STATE[guesses[r].feedback[c]] || 'absent'
      } else if (isCurrent) {
        letter = currentInput[c] || ''
        state  = letter ? 'filled' : 'empty'
      }

      tiles.push(
        <Tile
          key={c}
          letter={letter}
          state={state}
          revealed={isRevealing}
          delay={c * 80}          // stagger flip: 80 ms per tile
          bounce={isBouncing}
          bounceDelay={c * 60}    // stagger bounce: 60 ms per tile
        />
      )
    }

    const isCurrentRow = r === guesses.length
    const rowClass = [
      styles.row,
      isCurrentRow && shakeRow ? styles.shake : '',
    ].filter(Boolean).join(' ')

    rows.push(
      <div key={r} className={rowClass} role="row" aria-label={`Row ${r + 1}`}>
        {tiles}
      </div>
    )
  }

  return (
    <div className={styles.board} role="grid" aria-label="Wordle board">
      {rows}
    </div>
  )
}
