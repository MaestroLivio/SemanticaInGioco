import type { ConceptStats } from './adaptive'
import { statusOf } from './adaptive'
import type { Concept } from './types'

export interface ReviewItem {
  conceptId: string
  dueAt: number
  intervalIndex: number
  lastResult: 'corretto' | 'con-aiuto' | 'errore'
}

/** Intervalli in giorni: 1, 3, 7, 14, poi 30. Configurabili dall'adulto. */
export const DEFAULT_INTERVALS = [1, 3, 7, 14, 30]
const DAY = 86_400_000

export function scheduleNext(
  conceptId: string,
  previous: ReviewItem | undefined,
  result: ReviewItem['lastResult'],
  now: number,
  intervals: number[] = DEFAULT_INTERVALS,
): ReviewItem {
  const baseIndex = previous?.intervalIndex ?? 0
  let index = baseIndex
  if (result === 'errore') index = 0
  else if (result === 'con-aiuto') index = Math.max(0, index)
  else index = Math.min(intervals.length - 1, baseIndex + 1)
  const days = intervals[Math.min(index, intervals.length - 1)]
  return { conceptId, dueAt: now + days * DAY, intervalIndex: index, lastResult: result }
}

export function dueReviewItems(items: ReviewItem[], now: number): ReviewItem[] {
  return items.filter((i) => i.dueAt <= now).sort((a, b) => a.dueAt - b.dueAt)
}

export type ReviewReason = 'scaduto' | 'difficoltà' | 'mai-vista' | 'familiare'

export interface ReviewQueueEntry {
  conceptId: string
  reason: ReviewReason
  dueAt: number
}

/**
 * Elementi da riprendere oggi.
 *
 * Le scadenze restano in testa. Dopo di esse entrano, con un limite stretto,
 * i concetti in difficoltà, le parole mai viste pertinenti agli obiettivi del
 * profilo e le parole familiari e utili a comunicare. Ogni voce dichiara la
 * propria ragione; nessun concetto compare due volte.
 */
export function buildReviewQueue(
  items: ReviewItem[],
  stats: ConceptStats[],
  now: number,
  limit = 12,
  concepts: Concept[] = [],
  focusLemmas: string[] = [],
): ReviewQueueEntry[] {
  const queue: ReviewQueueEntry[] = []
  const seen = new Set<string>()
  const push = (entry: ReviewQueueEntry) => {
    if (seen.has(entry.conceptId) || queue.length >= limit) return
    seen.add(entry.conceptId)
    queue.push(entry)
  }

  for (const item of dueReviewItems(items, now)) {
    push({ conceptId: item.conceptId, reason: 'scaduto', dueAt: item.dueAt })
  }

  for (const stat of stats) {
    if (statusOf(stat) === 'da-ripassare') {
      push({ conceptId: stat.conceptId, reason: 'difficoltà', dueAt: stat.lastSeen })
    }
  }

  const byId = new Map(concepts.map((concept) => [concept.id, concept]))
  const focus = new Set(focusLemmas)
  const exposures = new Map(stats.map((stat) => [stat.conceptId, stat.exposures]))

  // Parole mai viste: prima quelle che rientrano negli obiettivi del profilo,
  // poi quelle con maggiore utilità comunicativa. Al massimo due per volta.
  const unseen = concepts
    .filter((concept) => (exposures.get(concept.id) ?? 0) === 0)
    .sort((a, b) => {
      const focusA = focus.has(a.lemma) ? 0 : 1
      const focusB = focus.has(b.lemma) ? 0 : 1
      return focusA - focusB || b.communicativeUse - a.communicativeUse || b.familiarity - a.familiarity
    })
  let unseenAdded = 0
  for (const concept of unseen) {
    if (unseenAdded >= 2) break
    const before = queue.length
    push({ conceptId: concept.id, reason: 'mai-vista', dueAt: now })
    if (queue.length > before) unseenAdded++
  }

  // Parole già incontrate, familiari e utili: un ripasso breve mantiene vive
  // quelle che servono davvero a comunicare.
  let familiarAdded = 0
  for (const stat of stats) {
    if (familiarAdded >= 2) break
    if (stat.exposures === 0 || statusOf(stat) === 'da-ripassare') continue
    const concept = byId.get(stat.conceptId)
    if (!concept || concept.familiarity < 4 || concept.communicativeUse < 4) continue
    const before = queue.length
    push({ conceptId: stat.conceptId, reason: 'familiare', dueAt: stat.lastSeen })
    if (queue.length > before) familiarAdded++
  }

  return queue.slice(0, limit)
}

export function describeDue(dueAt: number, now: number): string {
  const diff = Math.round((dueAt - now) / DAY)
  if (diff <= 0) return 'da riprendere oggi'
  if (diff === 1) return 'domani'
  return `tra ${diff} giorni`
}
