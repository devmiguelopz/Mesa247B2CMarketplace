import AsyncStorage from '@react-native-async-storage/async-storage'
import { ExperimentVariant, FeatureFlags, ExperimentAssignment } from './types'
import {
  EXPERIMENTS,
  STORAGE_KEY_PREFIX,
  DEFAULT_FEATURE_FLAGS,
  RESTAURANT_CARD_EXPERIMENT,
} from './experiments.config'
import { analytics } from '../tracking'

const getStorageKey = (experimentId: string): string => `${STORAGE_KEY_PREFIX}${experimentId}`

const assignRandomVariant = (): ExperimentVariant => {
  return Math.random() < 0.5 ? 'A' : 'B'
}

export const getVariant = async (experimentId: string): Promise<ExperimentVariant> => {
  try {
    const key = getStorageKey(experimentId)
    const stored = await AsyncStorage.getItem(key)

    if (stored) {
      const assignment: ExperimentAssignment = JSON.parse(stored)
      return assignment.variant
    }

    const experiment = EXPERIMENTS.find((e) => e.id === experimentId)
    if (!experiment) {
      return 'A'
    }

    const variant = assignRandomVariant()
    const assignment: ExperimentAssignment = {
      experimentId,
      variant,
      assignedAt: new Date().toISOString(),
    }

    await AsyncStorage.setItem(key, JSON.stringify(assignment))
    analytics.track('ExperimentExposed', {
      experimentId,
      variant,
      assignedAt: assignment.assignedAt,
    })
    return variant
  } catch {
    return 'A'
  }
}

export const getFeatureFlags = async (): Promise<FeatureFlags> => {
  try {
    const cardVariant = await getVariant(RESTAURANT_CARD_EXPERIMENT.id)

    return {
      ...DEFAULT_FEATURE_FLAGS,
      restaurantCardVariant: cardVariant,
    }
  } catch {
    return DEFAULT_FEATURE_FLAGS
  }
}

export const initExperiments = async (): Promise<void> => {
  for (const experiment of EXPERIMENTS) {
    await getVariant(experiment.id)
  }
}

export const resetExperiment = async (experimentId: string): Promise<void> => {
  try {
    const key = getStorageKey(experimentId)
    await AsyncStorage.removeItem(key)
  } catch {
    console.warn('Failed to reset experiment:', experimentId)
  }
}

export const resetAllExperiments = async (): Promise<void> => {
  for (const experiment of EXPERIMENTS) {
    await resetExperiment(experiment.id)
  }
}
