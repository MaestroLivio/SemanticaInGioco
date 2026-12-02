import { describe, expect, it } from 'vitest'
import { emptyStats, type ConceptStats } from './adaptive'
import type { Concept } from './types'
import { buildReviewQueue, type ReviewItem } from './srs'

function concept(id: string, options: { familiarity?: 1 | 2 | 3 | 4 | 5; use?: 1 | 2 | 3 | 4 | 5 } = {}): Concept {
  return {
    id,
    lemma: id,
    pos: 'nome',
    category: 'animali',
    definition: `Definizione di ${id}.`,
    features: ['una caratteristica'],
    relations: [],
    examples: [],
    difficulty: 2,
    familiarity: options.familiarity ?? 3,
    communicativeUse: options.use ?? 3,
  }
}

function stat(id: string, patch: Partial<ConceptStats> = {}): ConceptStats {
  return { ...emptyStats(id), ...patch }
}

const NOW = 1_700_000_000_000
const DAY = 86_400_000

describe('coda di ripasso', () => {
  it('mette prima le scadenze e non ripete i concetti', () => {
    const due: ReviewItem[] = [
      { conceptId: 'mela', dueAt: NOW - DAY, intervalIndex: 1, lastResult: 'corretto' },
      { conceptId: 'pera', dueAt: NOW - 2 * DAY, intervalIndex: 0, lastResult: 'errore' },
    ]
    const stats = [stat('pera', { exposures: 2, incorrect: 1, streak: 0 }), stat('cane', { exposures: 3, correct: 3 })]
    const concepts = [concept('mela'), concept('pera'), concept('cane', { familiarity: 5, use: 5 }), concept('sedia', { use: 5 })]
    const queue = buildReviewQueue(due, stats, NOW, 10, concepts, ['sedia'])

    // La scadenza più vecchia viene prima.
    expect(queue.map((entry) => entry.conceptId).slice(0, 2)).toEqual(['pera', 'mela'])
    expect(queue[0].reason).toBe('scaduto')
    expect(new Set(queue.map((entry) => entry.conceptId)).size).toBe(queue.length)
    expect(queue.find((entry) => entry.conceptId === 'sedia')?.reason).toBe('mai-vista')
    expect(queue.find((entry) => entry.conceptId === 'cane')?.reason).toBe('familiare')
  })

  it('rispetta il limite senza perdere la priorità delle scadenze', () => {
    const due: ReviewItem[] = [{ conceptId: 'mela', dueAt: NOW - DAY, intervalIndex: 0, lastResult: 'corretto' }]
    const queue = buildReviewQueue(due, [], NOW, 1, [concept('sedia')])
    expect(queue).toHaveLength(1)
    expect(queue[0].conceptId).toBe('mela')
  })

  it('senza l’archivio dei concetti resta la coda precedente', () => {
    const stats = [stat('palla', { exposures: 1, incorrect: 1, streak: 0 })]
    const queue = buildReviewQueue([], stats, NOW, 5)
    expect(queue).toEqual([{ conceptId: 'palla', reason: 'difficoltà', dueAt: stats[0].lastSeen }])
  })

  it('aggiunge al massimo due parole mai viste e due familiari', () => {
    const concepts = Array.from({ length: 6 }, (_, i) => concept(`nuova-${i}`, { use: 5 }))
    const stats = Array.from({ length: 6 }, (_, i) =>
      stat(`nota-${i}`, { exposures: 2, correct: 2 }),
    )
    const familiarConcepts = stats.map((s) => concept(s.conceptId, { familiarity: 5, use: 5 }))
    const queue = buildReviewQueue([], stats, NOW, 20, [...concepts, ...familiarConcepts])
    expect(queue.filter((entry) => entry.reason === 'mai-vista')).toHaveLength(2)
    expect(queue.filter((entry) => entry.reason === 'familiare')).toHaveLength(2)
  })
})
