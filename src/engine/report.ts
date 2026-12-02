import type { Attempt, ConceptStats } from './adaptive'
import { statusOf } from './adaptive'
import type { ExerciseKind } from './exercise'
import type { Level } from './types'
import type { SessionRequest } from './session'
import { nextStepRecommendation } from './pedagogy'

/**
 * Aggregazioni del report operativo e del confronto tra periodi.
 *
 * Regole condivise con la dashboard:
 * - le dimensioni restano separate, nessun punteggio complessivo;
 * - ogni cella dichiara la propria numerosità n;
 * - sotto n = 5 il confronto è segnalato come poco affidabile, non nascosto.
 */

const DAY = 86_400_000
export const LOW_SAMPLE_THRESHOLD = 5

export interface PeriodRange {
  from: number
  to: number
}

/** Intervallo che comprende oggi e i `days` giorni precedenti. `0` = tutto. */
export function rangeForDays(days: number, now: number): PeriodRange {
  if (days <= 0) return { from: 0, to: now }
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  return { from: start.getTime() - (days - 1) * DAY, to: now }
}

/** L'intervallo precedente della stessa durata, per il confronto. */
export function previousRange(range: PeriodRange): PeriodRange {
  const span = range.to - range.from
  return { from: range.from - span - 1, to: range.from - 1 }
}

export function inRange(at: number, range: PeriodRange): boolean {
  return at >= range.from && at <= range.to
}

export interface DimensionCount {
  correct: number
  total: number
}

export interface DimensionCell extends DimensionCount {
  id: 'recettiva' | 'espressiva' | 'profondita' | 'autonomia'
  label: string
}

const RECEPTIVE: ExerciseKind[] = [
  'choose-image',
  'choose-label',
  'multi-select',
  'odd-one-out',
  'spatial-place',
  'ordering',
  'categorize',
  'pair-match',
  'sentence-build',
]
const EXPRESSIVE: ExerciseKind[] = ['open-recall', 'open-describe']
const DEPTH_MODULES = new Set(['m2', 'm4', 'm5', 'm14', 'm19', 'm6', 'm18'])

function count(list: Attempt[], predicate: (attempt: Attempt) => boolean): DimensionCount {
  let total = 0
  let correct = 0
  for (const attempt of list) {
    if (!predicate(attempt)) continue
    total++
    if (attempt.correct) correct++
  }
  return { correct, total }
}

/** Le quattro dimensioni, ciascuna con il proprio campione. */
export function dimensionCells(attempts: Attempt[]): DimensionCell[] {
  const receptive = count(attempts, (a) => RECEPTIVE.includes(a.kind))
  const expressive = count(attempts, (a) => EXPRESSIVE.includes(a.kind))
  const depth = count(attempts, (a) => DEPTH_MODULES.has(a.moduleId))
  // Autonomia: quante risposte corrette sono arrivate senza aiuto, sul totale
  // delle risposte del periodo (non solo su quelle senza aiuto).
  const autonomy = {
    correct: attempts.filter((attempt) => attempt.correct && !attempt.usedHint).length,
    total: attempts.length,
  }
  return [
    { id: 'recettiva', label: 'Comprensione recettiva', ...receptive },
    { id: 'espressiva', label: 'Competenza espressiva', ...expressive },
    { id: 'profondita', label: 'Profondità semantica', ...depth },
    { id: 'autonomia', label: 'Autonomia (senza aiuti)', ...autonomy },
  ]
}

export interface ReportSession {
  startedAt: number
  exercises: number
  correct: number
  aided: number
  skipped: number
}

export interface ModuleCount {
  moduleId: string
  attempts: number
  correct: number
  aided: number
}

export interface ReportAction {
  id: string
  title: string
  why: string
  moduleIds: string[]
  level: Level
  mode: SessionRequest['mode']
  conceptIds?: string[]
}

export interface PeriodReport {
  range: PeriodRange
  attempts: Attempt[]
  sessions: ReportSession[]
  totals: {
    sessions: number
    exercises: number
    correct: number
    aided: number
    skipped: number
  }
  dimensions: DimensionCell[]
  byModule: ModuleCount[]
  actions: ReportAction[]
}

const MODE_FALLBACK: SessionRequest['mode'] = 'misto'

function medianLevel(attempts: Attempt[]): Level {
  if (!attempts.length) return 2
  const sorted = [...attempts.map((a) => a.level)].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)] ?? 2
}

function topModules(attempts: Attempt[], limit = 2): string[] {
  const counts = new Map<string, number>()
  for (const attempt of attempts) counts.set(attempt.moduleId, (counts.get(attempt.moduleId) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([id]) => id)
}

/**
 * Azioni avviabili (3–5 quando ci sono dati). Ogni azione dichiara la ragione
 * che la sostiene: nessuna decisione automatica al posto dell'adulto.
 */
export function buildReportActions(
  periodAttempts: Attempt[],
  stats: ConceptStats[],
): ReportAction[] {
  if (!periodAttempts.length) return []
  const actions: ReportAction[] = []
  const next = nextStepRecommendation(stats)
  if (next) {
    actions.push({
      id: 'prossimo-passo',
      title: next.title,
      why: next.why,
      moduleIds: next.moduleIds,
      level: next.level,
      mode: next.mode,
      conceptIds: next.conceptIds,
    })
  }

  // Parole con più errori nel periodo: il campione è del periodo, non di sempre.
  const errors = new Map<string, number>()
  for (const attempt of periodAttempts) {
    if (attempt.correct) continue
    const id = attempt.targetConceptId ?? attempt.conceptIds[0]
    if (!id) continue
    errors.set(id, (errors.get(id) ?? 0) + 1)
  }
  const worst = [...errors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
  if (worst.length) {
    const ids = worst.map(([id]) => id)
    const modules = [...new Set(periodAttempts.filter((a) => ids.includes(a.targetConceptId ?? a.conceptIds[0] ?? '')).map((a) => a.moduleId))]
    actions.push({
      id: 'riprendi-errori',
      title: 'Riprendi le parole con più errori nel periodo',
      why: `${worst.length === 1 ? 'Una parola ha' : `${worst.length} parole hanno`} ricevuto più risposte da riprovare (${worst.map(([, n]) => n).join(', ')}). Un ripasso ravvicinato vale più di un esercizio nuovo.`,
      moduleIds: modules.length ? modules : topModules(periodAttempts),
      level: medianLevel(periodAttempts.filter((a) => ids.includes(a.targetConceptId ?? ''))),
      mode: 'ripasso',
      conceptIds: ids,
    })
  }

  // Generalizzazione: stesso lessico, tipo di attività diverso da quelli usati.
  const usedKinds = new Set(periodAttempts.map((a) => a.kind))
  const modules = topModules(periodAttempts)
  if (modules.length) {
    actions.push({
      id: 'generalizza',
      title: 'Prova lo stesso lessico in un tipo di attività diverso',
      why: `Nel periodo sono comparse ${usedKinds.size} tipi di attività. Cambiare formato aiuta a capire se la parola è acquisita o solo legata all'esercizio.`,
      moduleIds: modules,
      level: medianLevel(periodAttempts),
      mode: 'consolidamento',
    })
  }

  // Se le prime proposte sono poche, una sessione breve sulle parole del periodo.
  if (actions.length < 3) {
    const conceptIds = [...new Set(periodAttempts.map((a) => a.targetConceptId ?? a.conceptIds[0]).filter((id): id is string => Boolean(id)))].slice(0, 8)
    actions.push({
      id: 'sessione-periodo',
      title: 'Sessione breve sulle parole del periodo',
      why: 'Mantiene il filo del lavoro fatto, senza introdurre parole nuove: utile quando il periodo è iniziato da poco.',
      moduleIds: modules.length ? modules : ['m1'],
      level: medianLevel(periodAttempts),
      mode: MODE_FALLBACK,
      conceptIds: conceptIds.length ? conceptIds : undefined,
    })
  }

  if (actions.length < 3) {
    actions.push({
      id: 'nuove-parole',
      title: 'Allarga il vocabolario con una parola nuova',
      why: 'Dopo il consolidamento, una parola nuova della stessa categoria mantiene la motivazione senza cambiare argomento.',
      moduleIds: modules.length ? modules : ['m1'],
      level: Math.min(6, medianLevel(periodAttempts) + 1) as Level,
      mode: 'nuovi',
    })
  }

  return actions.slice(0, 5)
}

export function buildPeriodReport(
  attempts: Attempt[],
  sessions: ReportSession[],
  range: PeriodRange,
  stats: ConceptStats[] = [],
): PeriodReport {
  const periodAttempts = attempts.filter((a) => inRange(a.at, range)).sort((a, b) => a.at - b.at)
  const periodSessions = sessions.filter((s) => inRange(s.startedAt, range))

  const byModuleMap = new Map<string, ModuleCount>()
  for (const attempt of periodAttempts) {
    const entry = byModuleMap.get(attempt.moduleId) ?? {
      moduleId: attempt.moduleId,
      attempts: 0,
      correct: 0,
      aided: 0,
    }
    entry.attempts++
    if (attempt.correct) entry.correct++
    if (attempt.usedHint) entry.aided++
    byModuleMap.set(attempt.moduleId, entry)
  }

  return {
    range,
    attempts: periodAttempts,
    sessions: periodSessions,
    totals: {
      sessions: periodSessions.length,
      exercises: periodSessions.reduce((sum, s) => sum + s.exercises, 0),
      correct: periodSessions.reduce((sum, s) => sum + s.correct, 0),
      aided: periodSessions.reduce((sum, s) => sum + s.aided, 0),
      skipped: periodSessions.reduce((sum, s) => sum + s.skipped, 0),
    },
    dimensions: dimensionCells(periodAttempts),
    byModule: [...byModuleMap.values()].sort((a, b) => b.attempts - a.attempts),
    actions: buildReportActions(periodAttempts, stats),
  }
}

export interface ComparisonRow {
  id: DimensionCell['id']
  label: string
  current: DimensionCount
  previous: DimensionCount
  /** Differenza in punti percentuali; null se manca un campione. */
  deltaPoints: number | null
  /** Vero quando una delle due celle ha n < 5: il confronto va letto con cautela. */
  lowSample: boolean
}

function rate(cell: DimensionCount): number | null {
  return cell.total ? cell.correct / cell.total : null
}

/**
 * Confronto tra due intervalli, dimensione per dimensione.
 * Non produce alcun punteggio complessivo.
 */
export function comparePeriods(
  attempts: Attempt[],
  current: PeriodRange,
  previous: PeriodRange,
  lowSampleThreshold = LOW_SAMPLE_THRESHOLD,
): ComparisonRow[] {
  const currentCells = dimensionCells(attempts.filter((a) => inRange(a.at, current)))
  const previousCells = dimensionCells(attempts.filter((a) => inRange(a.at, previous)))
  return currentCells.map((cell) => {
    const other = previousCells.find((entry) => entry.id === cell.id) ?? { id: cell.id, label: cell.label, correct: 0, total: 0 }
    const currentRate = rate(cell)
    const previousRate = rate(other)
    return {
      id: cell.id,
      label: cell.label,
      current: { correct: cell.correct, total: cell.total },
      previous: { correct: other.correct, total: other.total },
      deltaPoints:
        currentRate === null || previousRate === null ? null : Math.round((currentRate - previousRate) * 100),
      lowSample: cell.total < lowSampleThreshold || other.total < lowSampleThreshold,
    }
  })
}

/** Stato sintetico del periodo, usato solo per il testo di sintesi. */
export function periodSummaryLines(report: PeriodReport, stats: ConceptStats[]): string[] {
  const lines: string[] = []
  lines.push(
    `${report.totals.sessions} sessioni, ${report.attempts.length} risposte registrate nel periodo scelto.`,
  )
  const fragile = stats.filter((s) => statusOf(s) === 'da-ripassare').length
  if (fragile) lines.push(`${fragile} concetti risultano da riprendere: sono elencati sotto, senza punteggi.`)
  const lowCells = report.dimensions.filter((cell) => cell.total > 0 && cell.total < LOW_SAMPLE_THRESHOLD)
  if (lowCells.length) {
    lines.push(
      `${lowCells.length === 1 ? 'Una dimensione ha' : `${lowCells.length} dimensioni hanno`} meno di ${LOW_SAMPLE_THRESHOLD} risposte: il dato descrive un episodio, non una tendenza.`,
    )
  }
  return lines
}
