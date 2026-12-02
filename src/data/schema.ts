import type { Category, Concept, RelationType, SemanticMap, Story } from '../engine/types'
import { RELATION_LABELS } from '../engine/types'
import type { Exercise } from '../engine/exercise'
import { CATEGORIES, CATEGORY_BY_ID } from './categories'
import { CONCEPTS, CONCEPT_BY_ID } from './lexicon'
import { EXERCISE_BANK } from './bank'
import { STORIES } from './stories'
import { SEMANTIC_MAPS } from './maps'
import { MODULES } from './modules'

/**
 * Schema runtime minimale dei contenuti.
 *
 * Non sostituisce la revisione umana: verifica che ogni contenuto abbia i
 * campi e i riferimenti necessari per essere giocato, e misura quanti item
 * hanno una revisione dichiarata (`review`) e quanti restano da rivedere.
 */

export interface SchemaIssue {
  collection: 'concetti' | 'categorie' | 'esercizi' | 'storie' | 'mappe'
  id: string
  message: string
}

export interface ReviewCount {
  total: number
  reviewed: number
}

export interface ReviewAudit {
  concepts: ReviewCount
  categories: ReviewCount
  exercises: ReviewCount
  stories: ReviewCount
  maps: ReviewCount
  total: number
  reviewed: number
  /** Elenco esplicito di ciò che non ha ancora una revisione dichiarata. */
  unreviewed: { collection: keyof Omit<ReviewAudit, 'total' | 'reviewed' | 'unreviewed'>; id: string }[]
}

const LEVELS = new Set([1, 2, 3, 4, 5, 6])
const KINDS = new Set([
  'choose-image',
  'choose-label',
  'multi-select',
  'pair-match',
  'ordering',
  'categorize',
  'odd-one-out',
  'spatial-place',
  'sentence-build',
  'open-recall',
  'open-describe',
])
const MODULE_IDS = new Set(MODULES.map((m) => m.id))

function nonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function checkReview(
  collection: SchemaIssue['collection'],
  id: string,
  review: { by?: string; at?: string } | undefined,
  issues: SchemaIssue[],
) {
  if (!review) return
  if (!nonEmpty(review.by)) issues.push({ collection, id, message: 'revisione senza autore' })
  if (!nonEmpty(review.at) || Number.isNaN(Date.parse(review.at))) {
    issues.push({ collection, id, message: 'revisione senza data valida' })
  }
}

function uniqueIds(collection: SchemaIssue['collection'], items: { id: string }[], issues: SchemaIssue[]) {
  const seen = new Set<string>()
  for (const item of items) {
    if (seen.has(item.id)) issues.push({ collection, id: item.id, message: 'id duplicato' })
    seen.add(item.id)
  }
}

export function validateConceptSchema(concept: Concept): SchemaIssue[] {
  const issues: SchemaIssue[] = []
  const push = (message: string) => issues.push({ collection: 'concetti', id: concept.id, message })
  if (!nonEmpty(concept.id)) push('id mancante')
  if (!nonEmpty(concept.lemma)) push('lemma mancante')
  if (!nonEmpty(concept.definition) || concept.definition.trim().length < 8) push('definizione troppo breve')
  if (!CATEGORY_BY_ID.has(concept.category)) push(`categoria inesistente: ${concept.category}`)
  if (!LEVELS.has(concept.difficulty)) push(`difficoltà non valida: ${concept.difficulty}`)
  if (concept.familiarity < 1 || concept.familiarity > 5) push('familiarità fuori scala')
  if (concept.communicativeUse < 1 || concept.communicativeUse > 5) push('utilità comunicativa fuori scala')
  for (const relation of concept.relations) {
    if (!RELATION_LABELS[relation.type]) push(`relazione non tipizzata: ${relation.type}`)
    // Il lessico ammette collegamenti sia a concetti sia a categorie
    // (per esempio «è un tipo di verdura»): entrambi devono esistere.
    if (!CONCEPT_BY_ID.has(relation.target) && !CATEGORY_BY_ID.has(relation.target)) {
      push(`destinazione inesistente: ${relation.target}`)
    }
  }
  checkReview('concetti', concept.id, concept.review, issues)
  return issues
}

export function validateCategorySchema(category: Category): SchemaIssue[] {
  const issues: SchemaIssue[] = []
  const push = (message: string) => issues.push({ collection: 'categorie', id: category.id, message })
  if (!nonEmpty(category.id)) push('id mancante')
  if (!nonEmpty(category.label)) push('etichetta mancante')
  if (!nonEmpty(category.definition) || category.definition.trim().length < 10) push('definizione troppo breve')
  if (category.kind !== 'taxonomic' && category.kind !== 'thematic') push('tipo di categoria non valido')
  checkReview('categorie', category.id, category.review, issues)
  return issues
}

export function validateExerciseSchema(exercise: Exercise): SchemaIssue[] {
  const issues: SchemaIssue[] = []
  const push = (message: string) => issues.push({ collection: 'esercizi', id: exercise.id, message })
  if (!nonEmpty(exercise.id)) push('id mancante')
  if (!nonEmpty(exercise.prompt) || exercise.prompt.trim().length < 6) push('consegna troppo breve')
  if (!nonEmpty(exercise.moduleId)) push('modulo mancante')
  else if (!MODULE_IDS.has(exercise.moduleId)) push(`modulo inesistente: ${exercise.moduleId}`)
  if (!KINDS.has(exercise.kind)) push(`tipo non valido: ${exercise.kind}`)
  if (!LEVELS.has(exercise.level)) push(`livello non valido: ${exercise.level}`)
  if (!exercise.conceptIds.length) push('nessun concetto collegato')
  for (const id of exercise.conceptIds) {
    if (!CONCEPT_BY_ID.has(id) && !id.startsWith('custom-')) push(`concetto inesistente: ${id}`)
  }
  if (!['objective', 'adult', 'self'].includes(exercise.scoring)) push(`valutazione non valida: ${exercise.scoring}`)
  if (exercise.origin !== 'bank' && exercise.origin !== 'generated') push(`provenienza non valida: ${exercise.origin}`)

  const optionIds = new Set((exercise.options ?? []).map((option) => option.id))
  const correctInOptions = () => {
    for (const id of exercise.correct) {
      if (!optionIds.has(id)) push(`risposta corretta non presente fra le alternative: ${id}`)
    }
  }

  switch (exercise.kind) {
    case 'choose-image':
    case 'choose-label':
      if ((exercise.options?.length ?? 0) < 2) push('servono almeno due alternative')
      if (exercise.correct.length !== 1) push('serve una sola risposta corretta')
      correctInOptions()
      break
    case 'multi-select':
      if ((exercise.options?.length ?? 0) < 2) push('servono almeno due alternative')
      if (!exercise.correct.length) push('nessuna risposta corretta')
      correctInOptions()
      break
    case 'odd-one-out':
      if ((exercise.options?.length ?? 0) < 3) push('l\'intruso richiede almeno tre elementi')
      if (exercise.correct.length !== 1) push('serve un solo intruso')
      if (!nonEmpty(exercise.criterion)) push('criterio non dichiarato')
      correctInOptions()
      break
    case 'pair-match':
      if ((exercise.pairs?.length ?? 0) < 2) push('servono almeno due coppie')
      break
    case 'ordering':
      if ((exercise.sequence?.length ?? 0) < 2) push('sequenza troppo corta')
      break
    case 'categorize': {
      if ((exercise.bins?.length ?? 0) < 2) push('servono almeno due contenitori')
      const accepted = new Set<string>()
      for (const bin of exercise.bins ?? []) {
        if (!bin.accepts.length) push(`contenitore vuoto: ${bin.id}`)
        for (const id of bin.accepts) {
          if (accepted.has(id)) push(`elemento assegnato a due contenitori: ${id}`)
          accepted.add(id)
        }
      }
      break
    }
    case 'spatial-place': {
      if (!exercise.scene) push('scena mancante')
      else {
        if (exercise.scene.zones.length < 2) push('servono almeno due zone')
        if (!exercise.scene.zones.some((zone) => zone.id === exercise.scene?.correctZone)) {
          push('zona corretta non presente nella scena')
        }
      }
      break
    }
    case 'sentence-build':
      if ((exercise.sentence?.tokens.length ?? 0) < 2) push('frase troppo corta')
      if ((exercise.sentence?.correctOrder.length ?? 0) < 2) push('ordine corretto mancante')
      break
    case 'open-recall':
      if (!exercise.correct.length && !(exercise.options?.length ?? 0) && exercise.scoring !== 'adult')
        push('nessuna risposta di riferimento')
      break
    case 'open-describe':
      if (!(exercise.describe?.length ?? 0)) push('nessuna domanda di descrizione')
      break
  }

  checkReview('esercizi', exercise.id, exercise.review, issues)
  return issues
}

export function validateStorySchema(story: Story): SchemaIssue[] {
  const issues: SchemaIssue[] = []
  const push = (message: string) => issues.push({ collection: 'storie', id: story.id, message })
  if (!nonEmpty(story.id)) push('id mancante')
  if (!nonEmpty(story.title)) push('titolo mancante')
  if (!LEVELS.has(story.level)) push(`livello non valido: ${story.level}`)
  if (story.panels.length < 2) push('servono almeno due pannelli')
  for (const panel of story.panels) {
    if (!nonEmpty(panel.text)) push('pannello senza testo')
    for (const id of panel.conceptIds) if (!CONCEPT_BY_ID.has(id)) push(`concetto inesistente: ${id}`)
  }
  for (const question of story.questions) {
    if (question.options.filter((option) => option.correct).length !== 1) {
      push(`domanda senza una sola risposta corretta: ${question.text}`)
    }
  }
  checkReview('storie', story.id, story.review, issues)
  return issues
}

export function validateMapSchema(map: SemanticMap): SchemaIssue[] {
  const issues: SchemaIssue[] = []
  const push = (message: string) => issues.push({ collection: 'mappe', id: map.id, message })
  if (!nonEmpty(map.id)) push('id mancante')
  if (!CONCEPT_BY_ID.has(map.central)) push(`concetto centrale inesistente: ${map.central}`)
  if (map.nodes.length < 3) push('servono almeno tre nodi')
  for (const node of map.nodes) {
    if (!CONCEPT_BY_ID.has(node.conceptId)) push(`nodo inesistente: ${node.conceptId}`)
    if (!RELATION_LABELS[node.relation as RelationType]) push(`relazione non tipizzata: ${node.relation}`)
  }
  checkReview('mappe', map.id, map.review, issues)
  return issues
}

function countReview(items: { id: string; review?: { by: string; at: string } }[]) {
  return { total: items.length, reviewed: items.filter((item) => Boolean(item.review)).length }
}

export function auditReview(): ReviewAudit {
  const concepts = countReview(CONCEPTS)
  const categories = countReview(CATEGORIES)
  const exercises = countReview(EXERCISE_BANK)
  const stories = countReview(STORIES)
  const maps = countReview(SEMANTIC_MAPS)
  const unreviewed: ReviewAudit['unreviewed'] = []
  for (const concept of CONCEPTS) if (!concept.review) unreviewed.push({ collection: 'concepts', id: concept.id })
  for (const category of CATEGORIES) if (!category.review) unreviewed.push({ collection: 'categories', id: category.id })
  for (const exercise of EXERCISE_BANK) if (!exercise.review) unreviewed.push({ collection: 'exercises', id: exercise.id })
  for (const story of STORIES) if (!story.review) unreviewed.push({ collection: 'stories', id: story.id })
  for (const map of SEMANTIC_MAPS) if (!map.review) unreviewed.push({ collection: 'maps', id: map.id })
  const total = concepts.total + categories.total + exercises.total + stories.total + maps.total
  const reviewed = concepts.reviewed + categories.reviewed + exercises.reviewed + stories.reviewed + maps.reviewed
  return { concepts, categories, exercises, stories, maps, total, reviewed, unreviewed }
}

/** Verifica l'intero dataset: nessuna eccezione, solo un elenco di problemi. */
export function validateContentSchemas(): { issues: SchemaIssue[]; review: ReviewAudit } {
  const issues: SchemaIssue[] = []
  uniqueIds('concetti', CONCEPTS, issues)
  uniqueIds('categorie', CATEGORIES, issues)
  uniqueIds('esercizi', EXERCISE_BANK, issues)
  uniqueIds('storie', STORIES, issues)
  uniqueIds('mappe', SEMANTIC_MAPS, issues)
  for (const concept of CONCEPTS) issues.push(...validateConceptSchema(concept))
  for (const category of CATEGORIES) issues.push(...validateCategorySchema(category))
  for (const exercise of EXERCISE_BANK) issues.push(...validateExerciseSchema(exercise))
  for (const story of STORIES) issues.push(...validateStorySchema(story))
  for (const map of SEMANTIC_MAPS) issues.push(...validateMapSchema(map))
  return { issues, review: auditReview() }
}

/** Sezione del report: quanti contenuti hanno una revisione dichiarata. */
export function renderReviewMarkdown(review: ReviewAudit): string {
  const rows: [string, ReviewCount][] = [
    ['Concetti', review.concepts],
    ['Categorie', review.categories],
    ['Esercizi', review.exercises],
    ['Storie', review.stories],
    ['Mappe', review.maps],
  ]
  const lines: string[] = []
  lines.push('## Revisione dei contenuti')
  lines.push('')
  lines.push(
    `Contenuti con revisione dichiarata: **${review.reviewed}** su **${review.total}**. ` +
      'Ogni item senza il campo `review { by, at, note }` è elencato come da revisionare; il report non lo dichiara revisionato.',
  )
  lines.push('')
  lines.push('| Collezione | Revisionati | Totale |')
  lines.push('|---|---|---|')
  for (const [label, count] of rows) lines.push(`| ${label} | ${count.reviewed} | ${count.total} |`)
  lines.push('')
  const byCollection = new Map<string, string[]>()
  for (const item of review.unreviewed) {
    const list = byCollection.get(item.collection) ?? []
    list.push(item.id)
    byCollection.set(item.collection, list)
  }
  if (byCollection.size) {
    lines.push('Da revisionare (primi 20 per collezione):')
    lines.push('')
    for (const [collection, ids] of byCollection) {
      lines.push(`- **${collection}**: ${ids.slice(0, 20).join(', ')}${ids.length > 20 ? ` … (${ids.length} in totale)` : ''}`)
    }
  } else {
    lines.push('Tutti i contenuti hanno una revisione dichiarata.')
  }
  lines.push('')
  return lines.join('\n')
}
