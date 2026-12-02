import { describe, expect, it } from 'vitest'
import { createProfile, withProfileDefaults } from './profile'

describe('limite della scala di aiuti', () => {
  it('i profili nuovi partono da sei passi', () => {
    expect(createProfile('Volpe').hintMax).toBe(6)
  })

  it('i profili salvati senza il campo ricevono il valore di riserva', () => {
    const legacy = { id: 'p-legacy', nickname: 'Gufo' }
    expect(withProfileDefaults(legacy).hintMax).toBe(6)
  })

  it('il limite scelto dall’adulto viene conservato', () => {
    const profile = { ...createProfile('Lupo'), hintMax: 3 }
    expect(withProfileDefaults(profile).hintMax).toBe(3)
  })
})
