/**
 * GameOver – win / lose overlay with play-again and share buttons.
 */
import styles from './GameOver.module.css'

export default function GameOver({ status, secretWord, guessCount, onNewGame, onShare, mode }) {
  const won = status === 'won'

  const messages = [
    'Genius! 🧠',
    'Magnificent! ✨',
    'Impressive! 💪',
    'Splendid! 🌟',
    'Great! 👏',
    'Phew! 😅',
  ]
  const winMessage = messages[guessCount - 1] || 'Well done!'

  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <div className={styles.emoji}>{won ? '🎉' : '😔'}</div>
        <h2 className={styles.headline}>
          {won ? winMessage : 'Better luck next time!'}
        </h2>

        {!won && secretWord && (
          <div className={styles.revealBox}>
            <span className={styles.revealLabel}>The word was</span>
            <span className={styles.revealWord}>{secretWord}</span>
          </div>
        )}

        {won && (
          <p className={styles.sub}>
            You got it in <strong>{guessCount}</strong> {guessCount === 1 ? 'guess' : 'guesses'}!
          </p>
        )}

        <div className={styles.actions}>
          <button className={styles.shareBtn} onClick={onShare}>
            Share 📋
          </button>
          <button className={styles.newBtn} onClick={() => onNewGame('practice')}>
            {mode === 'daily' ? 'Play Practice' : 'New Game'}
          </button>
        </div>

        {mode !== 'daily' && (
          <button className={styles.dailyBtn} onClick={() => onNewGame('daily')}>
            Try today's daily challenge →
          </button>
        )}
      </div>
    </div>
  )
}
