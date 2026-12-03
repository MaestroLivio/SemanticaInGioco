import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

type Channel = 'polite' | 'assertive'
type Live = Record<Channel, string>

export type Announce = (message: string, options?: { assertive?: boolean }) => void

/**
 * Intervallo minimo fra due annunci: le risposte in rapida sequenza non
 * producono più messaggi sovrapposti, si annuncia solo l'ultimo.
 */
const THROTTLE_MS = 400
/** Riscrittura di un annuncio identico: la regione va svuotata e riempita. */
const REPEAT_MS = 60

const EMPTY: Live = { polite: '', assertive: '' }

const noop: Announce = () => {}

const AnnouncerContext = createContext<Announce>(noop)
const ClearAnnouncementContext = createContext(() => {})

export function useAnnounce(): Announce {
  return useContext(AnnouncerContext)
}

export function useClearAnnouncement(): () => void {
  return useContext(ClearAnnouncementContext)
}

/**
 * Una sola coppia di regioni live per tutta l'app (A11Y-003). I componenti
 * chiamano `useAnnounce` con un messaggio sintetico invece di avere ciascuno
 * la propria regione: lo screen reader riceve un annuncio per volta.
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<Live>(EMPTY)
  const pending = useRef<Live>({ ...EMPTY })
  const flushed = useRef<Live>({ ...EMPTY })
  const timer = useRef<number | null>(null)
  const repeatTimer = useRef<number | null>(null)

  const publish = useCallback((next: Live) => {
    const identical = next.polite === flushed.current.polite && next.assertive === flushed.current.assertive
    if (!identical) {
      flushed.current = next
      setLive(next)
      return
    }
    // Stesso testo di prima: senza svuotare la regione non verrebbe riletto.
    setLive(EMPTY)
    if (repeatTimer.current !== null) window.clearTimeout(repeatTimer.current)
    repeatTimer.current = window.setTimeout(() => {
      repeatTimer.current = null
      flushed.current = next
      setLive(next)
    }, REPEAT_MS)
  }, [])

  const announce = useCallback<Announce>(
    (message, options) => {
      const text = message.replace(/\s+/g, ' ').trim()
      if (!text) return
      const channel: Channel = options?.assertive ? 'assertive' : 'polite'
      pending.current = { ...pending.current, [channel]: text }
      if (timer.current !== null) return
      timer.current = window.setTimeout(() => {
        timer.current = null
        const next = { ...pending.current }
        pending.current = { ...EMPTY }
        publish(next)
      }, THROTTLE_MS)
    },
    [publish],
  )

  const reset = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    if (repeatTimer.current !== null) window.clearTimeout(repeatTimer.current)
    timer.current = repeatTimer.current = null
    pending.current = flushed.current = EMPTY
  }, [])
  const clear = useCallback(() => {
    reset()
    setLive(EMPTY)
  }, [reset])
  useEffect(() => reset, [reset])

  return (
    <AnnouncerContext.Provider value={announce}>
      <ClearAnnouncementContext.Provider value={clear}>{children}</ClearAnnouncementContext.Provider>
      {/* Le regioni restano montate: cambiarne il contenuto è ciò che viene
          annunciato. Vuote non producono alcun messaggio. */}
      <div className="sr-only" aria-live="polite" aria-atomic="true" data-live="polite">
        {live.polite}
      </div>
      <div className="sr-only" aria-live="assertive" aria-atomic="true" data-live="assertive">
        {live.assertive}
      </div>
    </AnnouncerContext.Provider>
  )
}
