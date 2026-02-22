import { useAtom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import { useEffect } from 'react'
import type { ExperimentName, ExperimentVariant } from '../types'
import { getVariant } from '../experiment-service'

const experimentAtoms: Record<
  ExperimentName,
  ReturnType<typeof atomWithStorage<ExperimentVariant>>
> = {
  restaurant_card_layout: atomWithStorage<ExperimentVariant>('exp_restaurant_card_layout', 'A'),
}

export function useExperiment(experimentName: ExperimentName): ExperimentVariant {
  const [variant, setVariant] = useAtom(experimentAtoms[experimentName])

  useEffect(() => {
    const assignedVariant = getVariant(experimentName)
    if (assignedVariant !== variant) {
      setVariant(assignedVariant)
    }
  }, [experimentName, variant, setVariant])

  return variant
}
