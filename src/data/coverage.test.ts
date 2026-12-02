import { describe, expect, it } from 'vitest'
import { EXERCISE_BANK } from './bank'
import { BANK_MODULES, buildCoverageReport, renderCoverageMarkdown } from './coverage'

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
    expect(first).toContain(`| Tipo | Item |`)
  })
})
