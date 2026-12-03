import type { Exercise } from '../engine/exercise'

/**
 * Attività aperte (DID-005). Ogni item dichiara il criterio con cui l'adulto
 * accetta la risposta: una parola, un sinonimo o una breve frase pertinente.
 * Non esiste una risposta unica e la valutazione resta adulta.
 */

const CRITERION =
  'È accettata una denominazione corretta del concetto target, anche con articolo, plurale o sinonimo pertinente; è accettata una breve frase che lo nomina in modo comprensibile.'

const targets = [
  { moduleId: 'm4', conceptId: 'mano', prompt: 'Guarda la mano e di’ come si chiama.' },
  { moduleId: 'm5', conceptId: 'piede', prompt: 'Guarda il piede e di’ come si chiama.' },
  { moduleId: 'm6', conceptId: 'occhio', prompt: 'Guarda l’occhio e di’ come si chiama.' },
  { moduleId: 'm7', conceptId: 'orecchio', prompt: 'Guarda l’orecchio e di’ come si chiama.' },
  { moduleId: 'm8', conceptId: 'naso', prompt: 'Guarda il naso e di’ come si chiama.' },
  { moduleId: 'm9', conceptId: 'bocca', prompt: 'Guarda la bocca e di’ come si chiama.' },
  { moduleId: 'm10', conceptId: 'dito', prompt: 'Guarda il dito e di’ come si chiama.' },
  { moduleId: 'm11', conceptId: 'gamba', prompt: 'Guarda la gamba e di’ come si chiama.' },
  { moduleId: 'm12', conceptId: 'braccio', prompt: 'Guarda il braccio e di’ come si chiama.' },
  { moduleId: 'm13', conceptId: 'viso', prompt: 'Guarda il viso e di’ come si chiama.' },
  { moduleId: 'm14', conceptId: 'capelli', prompt: 'Guarda i capelli e di’ come si chiamano.' },
  { moduleId: 'm15', conceptId: 'mano', prompt: 'Che cosa puoi fare con la mano? Rispondi con una frase.' },
  { moduleId: 'm16', conceptId: 'occhio', prompt: 'A che cosa serve l’occhio? Rispondi con una frase.' },
  { moduleId: 'm17', conceptId: 'piede', prompt: 'Dove sta il piede? Rispondi con una frase.' },
  { moduleId: 'm18', conceptId: 'orecchio', prompt: 'Che cosa ascolti con l’orecchio? Rispondi con un esempio.' },
]

export function buildOpenActivities(): Exercise[] {
  return targets.map((target, index) => ({
    id: `open-${target.moduleId}-${index + 1}`,
    moduleId: target.moduleId,
    kind: 'open-recall',
    level: 3,
    prompt: index < 11 ? 'Guarda la figura. Come si chiama?' : target.prompt,
    promptShort: index < 11 ? 'Come si chiama?' : target.prompt,
    conceptIds: [target.conceptId],
    targetConceptId: target.conceptId,
    correct: [],
    criterion: CRITERION,
    explanation: 'Non c’è una sola risposta giusta: l’adulto ascolta e conferma.',
    scoring: 'adult',
    origin: 'bank',
  }))
}
