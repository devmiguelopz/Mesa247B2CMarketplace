import { useAtomValue } from 'jotai'
import { featureFlagsAtom } from '../atoms'
import { ExperimentVariant } from '../types'
import { RESTAURANT_CARD_EXPERIMENT } from '../experiments.config'

type ExperimentName = typeof RESTAURANT_CARD_EXPERIMENT.id

const experimentToFlagKey: Record<ExperimentName, 'restaurantCardVariant'> = {
  [RESTAURANT_CARD_EXPERIMENT.id]: 'restaurantCardVariant',
}

export function useExperiment(experimentId: ExperimentName): ExperimentVariant {
  const flags = useAtomValue(featureFlagsAtom)
  const flagKey = experimentToFlagKey[experimentId]
  return flagKey ? flags[flagKey] : 'A'
}
