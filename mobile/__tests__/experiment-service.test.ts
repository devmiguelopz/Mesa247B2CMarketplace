import AsyncStorage from '@react-native-async-storage/async-storage'
import { getVariant, getFeatureFlags, initExperiments, resetAllExperiments } from '../experiments'
import { STORAGE_KEY_PREFIX, RESTAURANT_CARD_EXPERIMENT } from '../experiments/experiments.config'
import { analytics } from '../tracking'

jest.mock('../tracking', () => ({
  analytics: {
    track: jest.fn(),
    identify: jest.fn(),
    screen: jest.fn(),
  },
}))

describe('experiment-service', () => {
  beforeEach(async () => {
    await AsyncStorage.clear()
    jest.clearAllMocks()
  })

  it('asigna variante A o B aleatoriamente', async () => {
    const variant = await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    expect(['A', 'B']).toContain(variant)
  })

  it('persiste la variante en AsyncStorage', async () => {
    const variant = await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    const key = `${STORAGE_KEY_PREFIX}${RESTAURANT_CARD_EXPERIMENT.id}`
    const stored = await AsyncStorage.getItem(key)
    expect(stored).not.toBeNull()
    const parsed = JSON.parse(stored as string)
    expect(parsed.variant).toBe(variant)
  })

  it('retorna la misma variante en llamadas subsecuentes', async () => {
    const first = await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    const second = await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    const third = await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    expect(first).toBe(second)
    expect(second).toBe(third)
  })

  it('guarda assignedAt con formato ISO valido', async () => {
    await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    const key = `${STORAGE_KEY_PREFIX}${RESTAURANT_CARD_EXPERIMENT.id}`
    const stored = await AsyncStorage.getItem(key)
    const parsed = JSON.parse(stored as string)
    expect(parsed.assignedAt).toBeDefined()
    expect(new Date(parsed.assignedAt).toISOString()).toBe(parsed.assignedAt)
  })

  it('trackea ExperimentExposed solo en primera asignacion', async () => {
    const trackMock = analytics.track as jest.Mock
    await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    expect(trackMock).toHaveBeenCalledWith('ExperimentExposed', {
      experimentId: RESTAURANT_CARD_EXPERIMENT.id,
      variant: expect.stringMatching(/^[AB]$/),
      assignedAt: expect.any(String),
    })
    const callCount = trackMock.mock.calls.length
    await getVariant(RESTAURANT_CARD_EXPERIMENT.id)
    expect(trackMock.mock.calls.length).toBe(callCount)
  })

  it('retorna A como fallback para experimento desconocido', async () => {
    const variant = await getVariant('nonexistent-experiment')
    expect(variant).toBe('A')
  })

  it('resetAllExperiments limpia todas las variantes', async () => {
    await initExperiments()
    const key = `${STORAGE_KEY_PREFIX}${RESTAURANT_CARD_EXPERIMENT.id}`
    expect(await AsyncStorage.getItem(key)).not.toBeNull()
    await resetAllExperiments()
    expect(await AsyncStorage.getItem(key)).toBeNull()
  })

  it('getFeatureFlags retorna flags con variante del experimento', async () => {
    const flags = await getFeatureFlags()
    expect(['A', 'B']).toContain(flags.restaurantCardVariant)
  })

  it('initExperiments inicializa todos los experimentos configurados', async () => {
    await initExperiments()
    const key = `${STORAGE_KEY_PREFIX}${RESTAURANT_CARD_EXPERIMENT.id}`
    const stored = await AsyncStorage.getItem(key)
    expect(stored).not.toBeNull()
  })
})
