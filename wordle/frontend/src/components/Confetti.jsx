/**
 * Confetti – particles that rain down when the player wins.
 */
import { useEffect, useState } from 'react'
import styles from './Confetti.module.css'

const COLORS = ['#538d4e','#b59f3b','#c0392b','#2980b9','#8e44ad','#f39c12']
const PIECE_COUNT = 80

function randomBetween(a, b) { return a + Math.random() * (b - a) }

export default function Confetti({ active }) {
  const [pieces, setPieces] = useState([])

  useEffect(() => {
    if (!active) { setPieces([]); return }
    const newPieces = Array.from({ length: PIECE_COUNT }, (_, i) => ({
      id: i,
      left: randomBetween(0, 100),
      delay: randomBetween(0, 1.5),
      duration: randomBetween(2.5, 4.5),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: randomBetween(7, 14),
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
    }))
    setPieces(newPieces)
    const timer = setTimeout(() => setPieces([]), 5000)
    return () => clearTimeout(timer)
  }, [active])

  if (!pieces.length) return null

  return (
    <div className={styles.container} aria-hidden="true">
      {pieces.map(p => (
        <div
          key={p.id}
          className={styles.piece}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
