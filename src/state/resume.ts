import type { SessionRequest } from '../engine/session'

/**
 * Sessione interrotta: vive solo in `sessionStorage`, quindi sparisce alla
 * chiusura della finestra e non finisce nel backup. Serve a riprendere senza
 * perdere il lavoro di un bambino che ha toccato «Esci» per errore.
 */
export interface ResumeResult {
  completed: number
  correct: number
  aided: number
  skipped: number
  concepts: string[]
}

export interface ResumeRecord {
  profileId: string
  label?: string
  request: SessionRequest
  index: number
  result: ResumeResult
  savedAt: number
}

const KEY = 'semantica:resume'

function storage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export function saveResume(record: Omit<ResumeRecord, 'savedAt'>): void {
  const store = storage()
  if (!store) return
  try {
    store.setItem(KEY, JSON.stringify({ ...record, savedAt: Date.now() }))
  } catch {
    // La sessione continua comunque: la ripresa è un aiuto, non un requisito.
  }
}

export function readResume(profileId: string | undefined): ResumeRecord | null {
  const store = storage()
  if (!store || !profileId) return null
  try {
    const raw = store.getItem(KEY)
    if (!raw) return null
    const record = JSON.parse(raw) as ResumeRecord
    if (!record || record.profileId !== profileId) return null
    if (!record.request || typeof record.index !== 'number' || !record.result) return null
    return record
  } catch {
    return null
  }
}

export function clearResume(): void {
  storage()?.removeItem(KEY)
}

/** Stessa richiesta = stessa sessione riprendibile. */
export function sameRequest(a: SessionRequest, b: SessionRequest): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}
