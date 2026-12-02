import { describe, expect, it } from 'vitest'
import { applyAttempt, emptyStats, suggestLevel, type Attempt, type MasteryThresholds } from './adaptive'

function attempt(partial: Partial<Attempt> = {}): Attempt {
  return {
    id: `a-${Math.random().toString(36).slice(2, 8)}`,
    conceptIds: ['mela'],
    targetConceptId: 'mela',
    moduleId: 'm1',
    kind: 'choose-image',
    sessionId: 's1',
    correct: true,
    usedHint: false,
    hintLevel: 0,
    modality: 'tap',
    ms: 1200,
    at: Date.now(),
    origin: 'bank',
    level: 2,
    ...partial,
  }
}

/** Competenza con una sola sessione e un solo tipo: stabile solo con soglie basse. */
function quickLearner() {
  return {
    ...emptyStats('mela'),
    exposures: 4,
    correct: 4,
    independent: 4,
    streak: 3,
    sessions: ['s1'],
    kindsMastered: ['choose-image'],
  }
}

describe('suggestLevel e soglie del profilo', () => {
  it('con le soglie predefinite non alza il livello dopo una sola sessione', () => {
    expect(suggestLevel(quickLearner(), 3)).toBe(3)
  })

  it('usa le soglie del profilo per riconoscere la competenza stabile', () => {
    const personal: MasteryThresholds = { sessions: 1, kinds: 1, accuracy: 0.75, independent: 3 }
    expect(suggestLevel(quickLearner(), 3, personal)).toBe(4)
  })

  it('non abbassa il livello se le soglie personali non lo richiedono', () => {
    const stats = { ...quickLearner(), streak: 0, incorrect: 1, correct: 3 }
    expect(suggestLevel(stats, 4)).toBe(3)
  })
})

describe('famiglia di errore nei tentativi', () => {
  it('conserva la famiglia quando è presente', () => {
    const recorded = attempt({ correct: false, errorFamily: 'relazione' })
    expect(recorded.errorFamily).toBe('relazione')
  })

  it('accetta i tentativi salvati prima del campo, senza migrazione', () => {
    // I record esistenti non hanno `errorFamily`: undefined significa
    // "non registrata" e non deve rompere il calcolo delle statistiche.
    const legacy = attempt({ correct: false })
    delete (legacy as { errorFamily?: unknown }).errorFamily
    const stats = applyAttempt(emptyStats('mela'), legacy)
    expect(stats.exposures).toBe(1)
    expect(stats.incorrect).toBe(1)
    expect(stats.streak).toBe(0)
  })
})
