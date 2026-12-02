import { describe, expect, it } from 'vitest'
import { MODULE_BY_ID, MODULES, moduleTitle } from './modules'
import { ALL_KINDS } from './coverage'

describe('registro dei moduli', () => {
  it('ha 20 moduli con numeri 1–20 senza buchi', () => {
    expect(MODULES).toHaveLength(20)
    expect(MODULES.map((m) => m.number)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
  })

  it('ha identificativi univoci e indicizzati', () => {
    expect(new Set(MODULES.map((m) => m.id)).size).toBe(MODULES.length)
    expect(MODULE_BY_ID.size).toBe(MODULES.length)
    for (const module of MODULES) expect(MODULE_BY_ID.get(module.id)).toBe(module)
  })

  it('dichiara livelli validi e in ordine, senza duplicati', () => {
    for (const module of MODULES) {
      expect(module.levels.length).toBeGreaterThan(0)
      const sorted = [...module.levels].sort((a, b) => a - b)
      expect(module.levels).toEqual(sorted)
      expect(new Set(module.levels).size).toBe(module.levels.length)
      for (const level of module.levels) expect(level).toBeGreaterThanOrEqual(1)
      for (const level of module.levels) expect(level).toBeLessThanOrEqual(6)
    }
  })

  it('dichiara solo tipi di esercizio esistenti', () => {
    for (const module of MODULES) {
      expect(module.kinds.length).toBeGreaterThan(0)
      for (const kind of module.kinds) expect(ALL_KINDS).toContain(kind)
    }
  })

  it('ogni modulo ha un titolo e un obiettivo, con riserva per l’inglese', () => {
    for (const module of MODULES) {
      expect(module.title.trim().length).toBeGreaterThan(2)
      expect(module.goal.trim().length).toBeGreaterThan(20)
      expect(module.example.trim().length).toBeGreaterThan(5)
      expect(moduleTitle(module.id)).toBe(module.title)
    }
  })
})
