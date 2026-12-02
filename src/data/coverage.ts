import type { Level } from '../engine/types'
import type { ExerciseKind } from '../engine/exercise'
import { EXERCISE_BANK } from './bank'
import { MODULES } from './modules'
import { CONCEPTS } from './lexicon'

/**
 * Misura della copertura della banca curata.
 *
 * La banca dichiara per ogni item modulo, livello e tipo. Questo modulo
 * trasforma quelle dichiarazioni in una matrice ripetibile: nessun numero
 * scritto a mano nei documenti, tutto derivato dai dati.
 */

/** Soglia minima di item per ogni modulo attivo × livello dichiarato. */
export const COVERAGE_THRESHOLD = 3

/** I moduli 19 (mappe) e 20 (storie) non hanno item di banca per progetto. */
export const BANK_MODULES = MODULES.filter((m) => m.number <= 18)

export const ALL_KINDS: ExerciseKind[] = [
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
]

export interface CoverageCell {
  moduleId: string
  level: Level
  count: number
}

export interface CoverageGap {
  moduleId: string
  level: Level
  count: number
  missing: number
}

export interface ModuleCoverage {
  id: string
  number: number
  title: string
  levels: Level[]
  items: number
  /** Tipi dichiarati dal modulo ma assenti nella banca. */
  missingKinds: ExerciseKind[]
}

export interface CoverageReport {
  total: number
  threshold: number
  cells: CoverageCell[]
  gaps: CoverageGap[]
  modules: ModuleCoverage[]
  kinds: Record<ExerciseKind, number>
  /** Concetti del lessico mai usati dalla banca. */
  uncoveredConcepts: string[]
  /** Concetti difficili e poco familiari mai usati: la coda più scoperta. */
  rareUncovered: string[]
  /** Concetti usati una sola volta: copertura fragile. */
  singleUseConcepts: string[]
}

function emptyKinds(): Record<ExerciseKind, number> {
  return Object.fromEntries(ALL_KINDS.map((k) => [k, 0])) as Record<ExerciseKind, number>
}

export function buildCoverageReport(): CoverageReport {
  const kinds = emptyKinds()
  const counts = new Map<string, number>()
  const perModule = new Map<string, number>()
  const usedConcepts = new Map<string, number>()

  for (const ex of EXERCISE_BANK) {
    kinds[ex.kind] = (kinds[ex.kind] ?? 0) + 1
    const key = `${ex.moduleId}:${ex.level}`
    counts.set(key, (counts.get(key) ?? 0) + 1)
    perModule.set(ex.moduleId, (perModule.get(ex.moduleId) ?? 0) + 1)
    for (const id of ex.conceptIds) usedConcepts.set(id, (usedConcepts.get(id) ?? 0) + 1)
  }

  const cells: CoverageCell[] = []
  const gaps: CoverageGap[] = []
  const modules: ModuleCoverage[] = []

  for (const module of BANK_MODULES) {
    const launched = module.kinds.filter((k) => ALL_KINDS.includes(k))
    const present = new Set(EXERCISE_BANK.filter((e) => e.moduleId === module.id).map((e) => e.kind))
    modules.push({
      id: module.id,
      number: module.number,
      title: module.title,
      levels: module.levels,
      items: perModule.get(module.id) ?? 0,
      missingKinds: launched.filter((k) => !present.has(k)),
    })
    for (const level of module.levels) {
      const count = counts.get(`${module.id}:${level}`) ?? 0
      cells.push({ moduleId: module.id, level, count })
      if (count < COVERAGE_THRESHOLD) {
        gaps.push({ moduleId: module.id, level, count, missing: COVERAGE_THRESHOLD - count })
      }
    }
  }

  const uncoveredConcepts: string[] = []
  const rareUncovered: string[] = []
  const singleUseConcepts: string[] = []
  for (const concept of CONCEPTS) {
    const uses = usedConcepts.get(concept.id) ?? 0
    if (uses === 0) {
      uncoveredConcepts.push(concept.id)
      if (concept.difficulty >= 5 && concept.familiarity <= 2) rareUncovered.push(concept.id)
    } else if (uses === 1) {
      singleUseConcepts.push(concept.id)
    }
  }

  return {
    total: EXERCISE_BANK.length,
    threshold: COVERAGE_THRESHOLD,
    cells,
    gaps,
    modules,
    kinds,
    uncoveredConcepts,
    rareUncovered,
    singleUseConcepts,
  }
}

function pad(value: string | number, width: number): string {
  return String(value).padEnd(width, ' ')
}

/** Report leggibile: matrice moduli × livelli, tipi, buchi e concetti scoperti. */
export function renderCoverageMarkdown(report: CoverageReport, date = new Date()): string {
  const lines: string[] = []
  const levels: Level[] = [1, 2, 3, 4, 5, 6]
  const generated = date.toISOString().slice(0, 10)

  lines.push('# Copertura della banca')
  lines.push('')
  lines.push(`Report generato da \`npm run content:report\` il **${generated}**. Non modificare a mano: si rigenera dai dati.`)
  lines.push('')
  lines.push(`- Item verificati dalla banca: **${report.total}**`)
  lines.push(`- Moduli attivi misurati: **${report.modules.length}** (1–18; 19 mappe e 20 storie non usano la banca)`)
  lines.push(`- Soglia per modulo × livello dichiarato: **${report.threshold} item**`)
  lines.push(`- Celle sotto soglia: **${report.gaps.length}**`)
  lines.push(`- Concetti del lessico mai usati: **${report.uncoveredConcepts.length}**`)
  lines.push(`- Concetti con un solo item: **${report.singleUseConcepts.length}**`)
  lines.push('')

  lines.push('## Matrice modulo × livello')
  lines.push('')
  lines.push(`| Modulo | ${levels.map((l) => `L${l}`).join(' | ')} | Totale |`)
  lines.push(`|---|${levels.map(() => '---|').join('')}---|`)
  for (const module of report.modules) {
    const row = levels.map((level) => {
      const cell = report.cells.find((c) => c.moduleId === module.id && c.level === level)
      if (!cell) return '—'
      return cell.count < report.threshold ? `**${cell.count}**` : String(cell.count)
    })
    lines.push(`| ${module.number}. ${module.title} | ${row.join(' | ')} | ${module.items} |`)
  }
  lines.push('')
  lines.push('Le celle in grassetto sono sotto soglia; `—` significa livello non dichiarato dal modulo.')
  lines.push('')

  lines.push('## Tipi di esercizio')
  lines.push('')
  lines.push('| Tipo | Item |')
  lines.push('|---|---|')
  for (const kind of ALL_KINDS) lines.push(`| \`${kind}\` | ${report.kinds[kind]} |`)
  lines.push('')

  lines.push('## Buchi sotto soglia')
  lines.push('')
  if (!report.gaps.length) {
    lines.push('Nessun modulo attivo scende sotto la soglia nei livelli dichiarati.')
  } else {
    lines.push('| Modulo | Livello | Presenti | Mancanti |')
    lines.push('|---|---|---|---|')
    for (const gap of report.gaps) {
      lines.push(`| ${gap.moduleId} | ${gap.level} | ${gap.count} | ${gap.missing} |`)
    }
  }
  lines.push('')

  lines.push('## Tipi dichiarati e assenti')
  lines.push('')
  const missing = report.modules.filter((m) => m.missingKinds.length)
  if (!missing.length) lines.push('Ogni modulo ha in banca almeno un item per ciascun tipo dichiarato.')
  else {
    for (const module of missing) {
      lines.push(`- ${module.number}. ${module.title}: ${module.missingKinds.map((k) => `\`${k}\``).join(', ')}`)
    }
  }
  lines.push('')

  lines.push('## Concetti non ancora esercitati')
  lines.push('')
  lines.push(
    `${report.uncoveredConcepts.length} concetti del lessico non compaiono in nessun item della banca. ` +
      'Non è un difetto di per sé: la banca non deve esaurire il lessico, ma la coda difficile va guardata.',
  )
  lines.push('')
  if (report.rareUncovered.length) {
    lines.push(`Coda difficile mai esercitata (difficoltà ≥ 5, familiarità ≤ 2): ${report.rareUncovered.join(', ')}.`)
  } else {
    lines.push('Nessun concetto della coda difficile resta senza item.')
  }
  lines.push('')

  lines.push('## Revisione pedagogica')
  lines.push('')
  lines.push(
    'Il conteggio misura la presenza, non la qualità. Gli item aggiunti per colmare i buchi seguono i criteri ' +
      'di `CONTENT_AUDIT.md` §4 (distrattori plausibili, una sola risposta corretta, ambiguità dichiarate) e ' +
      'restano soggetti alla revisione del docente prima dell’uso in classe: il report non la sostituisce.',
  )
  lines.push('')

  return lines.join('\n')
}

export interface ContentSuggestion {
  conceptId: string
  lemma: string
  moduleId: string
  level: Level
  kind: ExerciseKind
  uses: number
  reason: string
}

function moduleForConcept(concept: (typeof CONCEPTS)[number]): { moduleId: string; kind: ExerciseKind } {
  switch (concept.pos) {
    case 'verbo':
      return { moduleId: 'm11', kind: 'choose-image' }
    case 'aggettivo':
      return { moduleId: 'm8', kind: 'choose-label' }
    case 'spazio':
      return { moduleId: 'm9', kind: 'spatial-place' }
    case 'tempo':
      return { moduleId: 'm10', kind: 'ordering' }
    case 'astratto':
      return { moduleId: 'm17', kind: 'choose-label' }
    default:
      return { moduleId: 'm1', kind: 'choose-image' }
  }
}

/**
 * Suggerimenti deterministici per la banca: nessun contenuto viene creato,
 * solo proposte ordinate con la motivazione e i metadati usati.
 */
export function suggestContentCandidates(report: CoverageReport, limit = 10): ContentSuggestion[] {
  const uses = new Map<string, number>()
  for (const exercise of EXERCISE_BANK) {
    for (const id of exercise.conceptIds) uses.set(id, (uses.get(id) ?? 0) + 1)
  }
  const seen = new Set<string>()
  const suggestions: ContentSuggestion[] = []

  // Prima i concetti mai usati, ordinati per utilità comunicativa e familiarità:
  // una parola utile a comunicare vale più di una parola rara.
  const uncovered = CONCEPTS.filter((concept) => (uses.get(concept.id) ?? 0) === 0).sort(
    (a, b) => b.communicativeUse - a.communicativeUse || b.familiarity - a.familiarity || a.difficulty - b.difficulty,
  )
  for (const concept of uncovered) {
    if (suggestions.length >= limit) break
    const target = moduleForConcept(concept)
    seen.add(concept.id)
    suggestions.push({
      conceptId: concept.id,
      lemma: concept.lemma,
      moduleId: target.moduleId,
      level: concept.difficulty,
      kind: target.kind,
      uses: 0,
      reason: `Mai esercitato; utilità comunicativa ${concept.communicativeUse}/5, familiarità ${concept.familiarity}/5, difficoltà ${concept.difficulty}/6. Proposto per ${target.moduleId} come ${target.kind}.`,
    })
  }

  // Poi i concetti con un solo item: una seconda esposizione in un tipo diverso
  // riduce il rischio di apprendimento legato al formato.
  const single = CONCEPTS.filter((concept) => uses.get(concept.id) === 1 && !seen.has(concept.id)).sort(
    (a, b) => b.communicativeUse - a.communicativeUse || b.familiarity - a.familiarity,
  )
  for (const concept of single) {
    if (suggestions.length >= limit) break
    const target = moduleForConcept(concept)
    const kind: ExerciseKind = target.kind === 'choose-image' ? 'choose-label' : 'choose-image'
    suggestions.push({
      conceptId: concept.id,
      lemma: concept.lemma,
      moduleId: target.moduleId,
      level: concept.difficulty,
      kind,
      uses: 1,
      reason: `Un solo item nella banca; utilità comunicativa ${concept.communicativeUse}/5 e familiarità ${concept.familiarity}/5 suggeriscono un secondo formato (${kind}).`,
    })
  }

  void report
  return suggestions.slice(0, limit)
}

export function renderSuggestionsMarkdown(suggestions: ContentSuggestion[], date = new Date()): string {
  const lines: string[] = []
  lines.push('# Proposte di contenuti')
  lines.push('')
  lines.push(
    `Generato da \`npm run content:report\` il **${date.toISOString().slice(0, 10)}**. Sono proposte deterministiche: nessun contenuto è stato creato o modificato. La revisione didattica umana è obbligatoria prima dell’uso.`,
  )
  lines.push('')
  lines.push('| # | Parola | Modulo | Livello | Tipo | Item attuali | Motivazione |')
  lines.push('|---|---|---|---|---|---|---|')
  suggestions.forEach((suggestion, index) => {
    lines.push(
      `| ${index + 1} | ${suggestion.lemma} | ${suggestion.moduleId} | ${suggestion.level} | ${suggestion.kind} | ${suggestion.uses} | ${suggestion.reason} |`,
    )
  })
  lines.push('')
  return lines.join('\n')
}

/** Riga di riepilogo per la console. */
export function coverageSummary(report: CoverageReport): string {
  const worst = [...report.gaps].sort((a, b) => a.count - b.count).slice(0, 5)
  return pad(`item totali: ${report.total}`, 24) +
    `celle sotto soglia: ${report.gaps.length} · concetti non esercitati: ${report.uncoveredConcepts.length}` +
    (worst.length ? `\npiù scoperti: ${worst.map((g) => `${g.moduleId}/L${g.level} (${g.count})`).join(', ')}` : '')
}
