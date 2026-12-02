import type { Attempt } from './adaptive'
import type { LearningPath, PathRequirement } from './types'
import { MODULE_BY_ID } from '../data/modules'

/**
 * Quanti tentativi su un modulo (al livello richiesto o superiore) servono
 * perché una base sia considerata \"incontrata\". Non è una soglia di
 * competenza: è solo il segno che il bambino ha già visto quel tipo di compito.
 */
export const PREREQUISITE_MIN_ATTEMPTS = 3

export interface RequirementStatus extends PathRequirement {
  moduleTitle: string
  /** Tentativi registrati sul modulo, al livello richiesto o superiore. */
  attempts: number
  met: boolean
}

export function checkPathRequirements(
  path: LearningPath,
  attempts: Attempt[],
  minAttempts = PREREQUISITE_MIN_ATTEMPTS,
): RequirementStatus[] {
  return (path.requirements ?? []).map((requirement) => {
    const module = MODULE_BY_ID.get(requirement.moduleId)
    const relevant = attempts.filter(
      (attempt) =>
        attempt.moduleId === requirement.moduleId &&
        (requirement.level === undefined || attempt.level >= requirement.level),
    )
    return {
      ...requirement,
      moduleTitle: module ? `${module.number}. ${module.title}` : requirement.moduleId,
      attempts: relevant.length,
      met: relevant.length >= minAttempts,
    }
  })
}

export function unmetRequirements(
  path: LearningPath,
  attempts: Attempt[],
  minAttempts = PREREQUISITE_MIN_ATTEMPTS,
): RequirementStatus[] {
  return checkPathRequirements(path, attempts, minAttempts).filter((status) => !status.met)
}

/** Spiegazione per l'adulto: che cosa manca, quanto, e perché serve. */
export function explainRequirement(status: RequirementStatus, minAttempts = PREREQUISITE_MIN_ATTEMPTS): string {
  const level = status.level === undefined ? '' : ` (livello ${status.level} o superiore)`
  const seen = status.attempts === 0 ? 'mai incontrato' : `${status.attempts} tentativi su ${minAttempts}`
  return `${status.moduleTitle}${level}: ${seen}. ${status.reason}`
}

/** Riga breve per l'elenco dei prerequisiti, con stato esplicito. */
export function requirementSummary(status: RequirementStatus, minAttempts = PREREQUISITE_MIN_ATTEMPTS): string {
  return status.met
    ? `Basi presenti — ${status.moduleTitle}`
    : `Da consolidare — ${status.moduleTitle} (${status.attempts}/${minAttempts} tentativi)`
}
