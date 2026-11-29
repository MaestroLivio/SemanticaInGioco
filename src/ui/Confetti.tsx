import type { CSSProperties } from 'react'

const PIECES = ['★', '●', '✦', '◆', '♥', '▲']

/**
 * Coriandoli decorativi per il momento della riuscita. Sono puramente
 * ornamentali: non annunciano nulla (aria-hidden) e rispettano la preferenza
 * "movimento ridotto" perché il CSS li nasconde in quel caso.
 */
export function Confetti({ pieces = 18, className = '' }: { pieces?: number; className?: string }) {
  return (
    <div className={`confetti ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: pieces }, (_, index) => {
        const style = {
          '--confetti-x': `${(index * 37 + 5) % 100}%`,
          '--confetti-delay': `${(index % 7) * 90}ms`,
          '--confetti-drift': `${((index % 5) - 2) * 22}px`,
          '--confetti-rotate': `${(index % 2 === 0 ? 1 : -1) * (200 + ((index * 53) % 320))}deg`,
          '--confetti-size': `${10 + (index % 4) * 5}px`,
          '--confetti-hue': [
            '#1c8a6f',
            '#f2a93b',
            '#2f6fc4',
            '#d9537f',
            '#7555c0',
            '#46a8dd',
          ][index % 6],
        } as CSSProperties
        return (
          <span key={index} className="confetti__piece" style={style}>
            {PIECES[index % PIECES.length]}
          </span>
        )
      })}
    </div>
  )
}
