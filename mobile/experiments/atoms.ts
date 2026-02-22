import { atom } from 'jotai'
import { ExperimentVariant, FeatureFlags } from './types'
import { DEFAULT_FEATURE_FLAGS } from './experiments.config'

export const featureFlagsAtom = atom<FeatureFlags>(DEFAULT_FEATURE_FLAGS)

export const restaurantCardVariantAtom = atom<ExperimentVariant>(
  (get) => get(featureFlagsAtom).restaurantCardVariant
)

export const showDistanceInCardAtom = atom<boolean>(
  (get) => get(featureFlagsAtom).showDistanceInCard
)

export const enableInfiniteScrollAtom = atom<boolean>(
  (get) => get(featureFlagsAtom).enableInfiniteScroll
)
