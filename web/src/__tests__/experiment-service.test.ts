import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getVariant, clearExperiments } from '@/experiments/experiment-service'

vi.mock('@/tracking', () => ({
  track: vi.fn(),
}))

describe('experiment-service', () => {
  beforeEach(() => {
    localStorage.clear()
    clearExperiments()
  })

  it('asigna variante A o B aleatoriamente', () => {
    const variant = getVariant('restaurant_card_layout')
    expect(['A', 'B']).toContain(variant)
  })

  it('persiste la variante en localStorage', () => {
    const variant = getVariant('restaurant_card_layout')
    const stored = JSON.parse(localStorage.getItem('mesa247_experiments') ?? '{}')
    expect(stored.restaurant_card_layout.variant).toBe(variant)
  })

  it('retorna la misma variante en llamadas subsecuentes', () => {
    const first = getVariant('restaurant_card_layout')
    const second = getVariant('restaurant_card_layout')
    const third = getVariant('restaurant_card_layout')
    expect(first).toBe(second)
    expect(second).toBe(third)
  })

  it('guarda assignedAt con timestamp valido', () => {
    const before = Date.now()
    getVariant('restaurant_card_layout')
    const after = Date.now()
    const stored = JSON.parse(localStorage.getItem('mesa247_experiments') ?? '{}')
    const assignedAt = stored.restaurant_card_layout.assignedAt as number
    expect(assignedAt).toBeGreaterThanOrEqual(before)
    expect(assignedAt).toBeLessThanOrEqual(after)
  })

  it('clearExperiments limpia localStorage', () => {
    getVariant('restaurant_card_layout')
    expect(localStorage.getItem('mesa247_experiments')).not.toBeNull()
    clearExperiments()
    expect(localStorage.getItem('mesa247_experiments')).toBeNull()
  })

  it('trackea ExperimentExposed solo en primera asignacion', async () => {
    const { track } = await import('@/tracking')
    getVariant('restaurant_card_layout')
    expect(track).toHaveBeenCalledWith('ExperimentExposed', {
      experiment: 'restaurant_card_layout',
      variant: expect.stringMatching(/^[AB]$/),
    })
    const callCount = vi.mocked(track).mock.calls.length
    getVariant('restaurant_card_layout')
    expect(vi.mocked(track).mock.calls.length).toBe(callCount)
  })

  it('retorna A como fallback para experimento desconocido', () => {
    const variant = getVariant('nonexistent_experiment' as 'restaurant_card_layout')
    expect(variant).toBe('A')
  })
})
