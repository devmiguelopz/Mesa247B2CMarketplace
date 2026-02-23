import { atom } from 'jotai'
import { ExperimentVariant, FeatureFlags } from './types'
import { DEFAULT_FEATURE_FLAGS } from './experiments.config'

export const featureFlagsAtom = atom<FeatureFlags>(DEFAULT_FEATURE_FLAGS)

export const restaurantCardVariantAtom = atom<ExperimentVariant>(
  (get) => get(featureFlagsAtom).restaurantCardVariant
)
