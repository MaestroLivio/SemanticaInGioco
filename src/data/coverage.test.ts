import { describe, expect, it } from 'vitest'
import { EXERCISE_BANK } from './bank'
import {
  BANK_MODULES,
  buildCoverageReport,
  renderCoverageMarkdown,
  renderSuggestionsMarkdown,
  suggestContentCandidates,
} from './coverage'

const report = buildCoverageReport()

describe('copertura della banca', () => {
  it('ogni modulo attivo ha almeno la soglia di item in ogni livello dichiarato', () => {
    const gaps = report.gaps.map((g) => `${g.moduleId}/L${g.level}=${g.count}`)
    expect(gaps, `celle sotto la soglia di ${report.threshold}: ${gaps.join(', ')}`).toEqual([])
  })

  it('misura ogni cella dei livelli dichiarati dai moduli attivi', () => {
    const expected = BANK_MODULES.reduce((total, module) => total + module.levels.length, 0)
    expect(report.cells.length).toBe(expected)
    expect(report.cells.length).toBeGreaterThan(80)
  })

  it('il totale misurato coincide con la banca caricata', () => {
    expect(report.total).toBe(EXERCISE_BANK.length)
    const sum = report.cells.reduce((total, cell) => total + cell.count, 0)
    expect(sum).toBe(EXERCISE_BANK.length)
  })

  it('il report è riproducibile e contiene la matrice', () => {
    const first = renderCoverageMarkdown(buildCoverageReport(), new Date('2026-12-02T00:00:00Z'))
    const second = renderCoverageMarkdown(buildCoverageReport(), new Date('2026-12-02T00:00:00Z'))
    expect(first).toBe(second)
    expect(first).toContain('## Matrice modulo × livello')
    expect(first).toContain('| Tipo | Item |')
  })
})

describe('suggerimenti di contenuto (AI-001)', () => {
  const suggestions = suggestContentCandidates(report, 10)

  it('propone al massimo dieci candidati senza duplicati', () => {
    expect(suggestions.length).toBeLessThanOrEqual(10)
    expect(suggestions.length).toBeGreaterThan(0)
    expect(new Set(suggestions.map((s) => s.conceptId)).size).toBe(suggestions.length)
  })

  it('cita i metadati usati e non crea contenuti', () => {
    const before = report.total
    for (const suggestion of suggestions) {
      expect(suggestion.reason).toMatch(/utilità comunicativa \d\/5/)
      expect(suggestion.reason).toMatch(/familiarità \d\/5/)
      expect(suggestion.level).toBeGreaterThanOrEqual(1)
      expect(suggestion.level).toBeLessThanOrEqual(6)
    }
    expect(buildCoverageReport().total).toBe(before)
  })

  it('il documento delle proposte dichiara che nulla è stato creato', () => {
    const markdown = renderSuggestionsMarkdown(suggestions, new Date('2026-12-02T00:00:00Z'))
    expect(markdown).toContain('nessun contenuto è stato creato')
    expect(markdown).toContain('2026-12-02')
  })
})
