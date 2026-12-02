import type { Attempt, ErrorFamily } from '../../engine/adaptive'

export interface Resolved {
  correct: boolean
  usedHint: boolean
  hintLevel: number
  modality: Attempt['modality']
  /** Famiglia dell'errore, presente solo quando la risposta non è corretta. */
  errorFamily?: ErrorFamily | null
}

export interface PlaylistResult {
  completed: number
  correct: number
  aided: number
  skipped: number
  concepts: string[]
}
