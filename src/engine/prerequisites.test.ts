import { describe, expect, it } from 'vitest'
import type { Attempt } from './adaptive'
import type { Level } from './types'
import { MODULE_BY_ID } from '../data/modules'
import { PATH_BY_ID, PATHS } from '../data/paths'
import {
  PREREQUISITE_MIN_ATTEMPTS,
  checkPathRequirements,
  explainRequirement,
  unmetRequirements,
} from './prerequisites'

function attempt(moduleId: string, level: Level, index = 0): Attempt {
  return {
    id: `a-${moduleId}-${level}-${index}`,
    conceptIds: ['cane'],
    targetConceptId: 'cane',
    moduleId,
    kind: 'choose-image',
    sessionId: 's-test',
    correct: true,
    usedHint: false,
    hintLevel: 0,
    modality: 'tap',
    ms: 1200,
    at: 1_700_000_000_000 + index,
    origin: 'bank',
    level,
  }
}

describe('prerequisiti dei percorsi', () => {
  it('ogni prerequisito riferisce un modulo e un livello dichiarati', () => {
    for (const path of PATHS) {
      for (const requirement of path.requirements ?? []) {
        const module = MODULE_BY_ID.get(requirement.moduleId)
        expect(module, `${path.id}: modulo ${requirement.moduleId}`).toBeDefined()
        if (requirement.level !== undefined) {
          expect(module?.levels, `${path.id}: livello ${requirement.level}`).toContain(requirement.level)
        }
      }
    }
  })

  it('senza tentativi la base risulta mancante e la spiegazione nomina il modulo', () => {
    const path = PATH_BY_ID.get('path-b')
    expect(path).toBeDefined()
    const statuses = checkPathRequirements(path!, [])
    expect(statuses).toHaveLength(1)
    expect(statuses[0].met).toBe(false)
    expect(statuses[0].attempts).toBe(0)
    const text = explainRequirement(statuses[0])
    expect(text).toContain('Parole e immagini')
    expect(text).toContain('mai incontrato')
    expect(text).toContain(statuses[0].reason)
  })

  it('conta solo i tentativi al livello richiesto o superiore', () => {
    const path = PATH_BY_ID.get('path-b')!
    const below = Array.from({ length: PREREQUISITE_MIN_ATTEMPTS }, (_, i) => attempt('m1', 1, i))
    expect(unmetRequirements(path, below)).toHaveLength(1)

    const enough = Array.from({ length: PREREQUISITE_MIN_ATTEMPTS }, (_, i) => attempt('m1', 2, i))
    expect(unmetRequirements(path, enough)).toHaveLength(0)
  })

  it('un percorso senza prerequisiti non produce avvisi', () => {
    const path = PATH_BY_ID.get('path-a')!
    expect(checkPathRequirements(path, [])).toHaveLength(0)
  })
})
