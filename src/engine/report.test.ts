import { describe, expect, it } from 'vitest'
import type { Attempt, ConceptStats } from './adaptive'
import { emptyStats } from './adaptive'
import type { ExerciseKind } from './exercise'
import type { Level } from './types'
import { MODULE_BY_ID } from '../data/modules'
import {
  LOW_SAMPLE_THRESHOLD,
  buildPeriodReport,
  comparePeriods,
  dimensionCells,
  previousRange,
  rangeForDays,
} from './report'

const DAY = 86_400_000
const NOW = new Date('2026-12-02T12:00:00').getTime()

let seq = 0
function attempt(
  at: number,
  options: {
    kind?: ExerciseKind
    moduleId?: string
    level?: Level
    correct?: boolean
    usedHint?: boolean
    conceptId?: string
  } = {},
): Attempt {
  seq++
  return {
    id: `a-${seq}`,
    conceptIds: [options.conceptId ?? 'cane'],
    targetConceptId: options.conceptId ?? 'cane',
    moduleId: options.moduleId ?? 'm1',
    kind: options.kind ?? 'choose-image',
    sessionId: `s-${seq}`,
    correct: options.correct ?? true,
    usedHint: options.usedHint ?? false,
    hintLevel: options.usedHint ? 1 : 0,
    modality: 'tap',
    ms: 1000,
    at,
    origin: 'bank',
    level: options.level ?? 2,
  }
}

function statsFor(conceptId: string, incorrect: number): ConceptStats {
  return { ...emptyStats(conceptId), exposures: incorrect + 1, incorrect, correct: 1, lastSeen: NOW, streak: 0 }
}

describe('periodi del report', () => {
  it('include oggi e i giorni precedenti, senza sconfinare', () => {
    const range = rangeForDays(7, NOW)
    expect(range.to).toBe(NOW)
    expect(range.from).toBe(new Date('2026-11-26T00:00:00').getTime())
    expect(range.from <= NOW - 6 * DAY).toBe(true)
    expect(range.from > NOW - 7 * DAY).toBe(true)
  })

  it('l’intervallo precedente ha la stessa durata e finisce prima del corrente', () => {
    const current = rangeForDays(14, NOW)
    const previous = previousRange(current)
    expect(previous.to).toBe(current.from - 1)
    expect(current.to - current.from).toBe(previous.to - previous.from)
  })
})

describe('report operativo', () => {
  it('aggrega solo il periodo scelto e dichiara le numerosità', () => {
    const range = rangeForDays(7, NOW)
    const attempts = [
      attempt(NOW - 1 * DAY, { moduleId: 'm1', correct: true }),
      attempt(NOW - 2 * DAY, { moduleId: 'm1', correct: false, usedHint: true }),
      attempt(NOW - 20 * DAY, { moduleId: 'm2', correct: true }),
    ]
    const sessions = [
      { startedAt: NOW - DAY, exercises: 2, correct: 1, aided: 1, skipped: 0 },
      { startedAt: NOW - 30 * DAY, exercises: 5, correct: 5, aided: 0, skipped: 0 },
    ]
    const report = buildPeriodReport(attempts, sessions, range, [statsFor('cane', 1)])
    expect(report.attempts).toHaveLength(2)
    expect(report.sessions).toHaveLength(1)
    expect(report.totals).toMatchObject({ sessions: 1, exercises: 2, correct: 1, aided: 1 })
    expect(report.byModule).toEqual([
      { moduleId: 'm1', attempts: 2, correct: 1, aided: 1 },
    ])
    expect(report.dimensions.find((d) => d.id === 'recettiva')).toMatchObject({ correct: 1, total: 2 })
    expect(report.dimensions.find((d) => d.id === 'autonomia')).toMatchObject({ correct: 1, total: 2 })
  })

  it('propone da 3 a 5 azioni avviabili e cita la ragione', () => {
    const range = rangeForDays(14, NOW)
    const attempts = [
      attempt(NOW - DAY, { moduleId: 'm1', correct: false, conceptId: 'cane' }),
      attempt(NOW - DAY, { moduleId: 'm2', correct: false, conceptId: 'gatto' }),
      attempt(NOW - 2 * DAY, { moduleId: 'm2', correct: true, conceptId: 'gatto' }),
    ]
    const report = buildPeriodReport(attempts, [], range, [statsFor('cane', 2), statsFor('gatto', 1)])
    expect(report.actions.length).toBeGreaterThanOrEqual(3)
    expect(report.actions.length).toBeLessThanOrEqual(5)
    expect(new Set(report.actions.map((a) => a.id)).size).toBe(report.actions.length)
    for (const action of report.actions) {
      expect(action.why.length).toBeGreaterThan(10)
      expect(action.moduleIds.length).toBeGreaterThan(0)
      expect(action.level).toBeGreaterThanOrEqual(1)
      expect(action.level).toBeLessThanOrEqual(6)
      for (const id of action.moduleIds) expect(MODULE_BY_ID.get(id), id).toBeDefined()
    }
    expect(report.actions.some((a) => a.id === 'riprendi-errori')).toBe(true)
  })

  it('senza dati non inventa azioni', () => {
    const report = buildPeriodReport([], [], rangeForDays(7, NOW), [])
    expect(report.actions).toHaveLength(0)
    expect(report.attempts).toHaveLength(0)
  })
})

describe('confronto tra periodi', () => {
  it('mostra n per cella e segnala i campioni sotto soglia', () => {
    const current = rangeForDays(7, NOW)
    const previous = previousRange(current)
    const attempts = [
      ...Array.from({ length: 6 }, () => attempt(NOW - DAY, { correct: true })),
      attempt(previous.from + DAY, { correct: false }),
    ]
    const rows = comparePeriods(attempts, current, previous)
    expect(rows).toHaveLength(4)
    const receptive = rows.find((r) => r.id === 'recettiva')!
    expect(receptive.current).toEqual({ correct: 6, total: 6 })
    expect(receptive.previous).toEqual({ correct: 0, total: 1 })
    expect(receptive.deltaPoints).toBe(100)
    expect(receptive.lowSample).toBe(true)
    expect(receptive.previous.total).toBeLessThan(LOW_SAMPLE_THRESHOLD)
  })

  it('non calcola differenze senza campione precedente', () => {
    const current = rangeForDays(7, NOW)
    const rows = comparePeriods([attempt(NOW - DAY)], current, previousRange(current))
    for (const row of rows) {
      if (row.previous.total === 0) expect(row.deltaPoints).toBeNull()
    }
  })

  it('le dimensioni restano separate', () => {
    const cells = dimensionCells([
      attempt(NOW, { kind: 'open-recall' }),
      attempt(NOW, { kind: 'choose-image', moduleId: 'm14' }),
    ])
    expect(cells.map((c) => c.id)).toEqual(['recettiva', 'espressiva', 'profondita', 'autonomia'])
    expect(cells.find((c) => c.id === 'recettiva')?.total).toBe(1)
    expect(cells.find((c) => c.id === 'espressiva')?.total).toBe(1)
    expect(cells.find((c) => c.id === 'profondita')?.total).toBe(1)
  })
})
