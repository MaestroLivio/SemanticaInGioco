import type { ReactNode } from 'react'

export type PictureState = 'neutral' | 'correct' | 'wrong' | 'dimmed'

interface PictureProps {
  src?: string
  alt: string
  label?: string
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg' | 'hero'
  state?: PictureState
  selected?: boolean
  onClick?: () => void
  disabled?: boolean
  scanned?: boolean
  badge?: ReactNode
  /** Numero-mostra il tasto rapido: entra nel nome accessibile insieme all'etichetta visibile. */
  shortcut?: number
  className?: string
}

/**
 * Stimolo visivo con etichetta opzionale. L'immagine è sempre accompagnata da
 * un testo alternativo: lo stato non è comunicato solo dal colore, ma anche
 * da un contorno e da un'icona.
 */
export function Picture({
  src,
  alt,
  label,
  showLabel = false,
  size = 'md',
  state = 'neutral',
  selected = false,
  onClick,
  disabled,
  scanned,
  badge,
  shortcut,
  className = '',
}: PictureProps) {
  const classes = [
    'picture',
    `picture--${size}`,
    selected ? 'is-selected' : '',
    state !== 'neutral' ? `is-${state}` : '',
    scanned ? 'is-scanned' : '',
    onClick ? 'is-clickable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      <span className="picture__frame">
        {src ? <img src={src} alt={alt} loading="lazy" draggable={false} /> : <span className="picture__missing">Immagine non disponibile</span>}
        {selected && state === 'neutral' && (
          <span className="picture__marker" aria-hidden="true">
            •
          </span>
        )}
        {state === 'correct' && (
          <span className="picture__marker picture__marker--correct" aria-hidden="true">
            ✓
          </span>
        )}
        {state === 'wrong' && (
          <span className="picture__marker picture__marker--wrong" aria-hidden="true">
            !
          </span>
        )}
        {badge}
      </span>
      {/* Lo spazio esplicito separa il numero del tasto dall'etichetta: senza,
          il testo visibile risulta «1pompiere» e non si ritrova nel nome. */}
      {showLabel && label && (
        <>
          {' '}
          <span className="picture__label">{label}</span>
        </>
      )}
    </>
  )

  if (!onClick) {
    return (
      <figure className={classes} aria-label={alt}>
        {content}
      </figure>
    )
  }

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={disabled}
      // Il nome accessibile contiene l'etichetta visibile e il tasto rapido
      // mostrato sul riquadro: senza il numero, chi usa la voce non ritrova
      // ciò che vede (WCAG 2.5.3).
      // L'ordine segue quello visivo (numero, etichetta, descrizione): il testo
      // mostrato deve comparire per intero nel nome accessibile.
      aria-label={`${shortcut ? `${shortcut} ` : ''}${label ? `${label}. ` : ''}${alt}${
        shortcut ? ` (tasto ${shortcut})` : ''
      }`}
      aria-pressed={selected}
    >
      {content}
    </button>
  )
}
