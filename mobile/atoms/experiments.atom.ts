import { atom } from 'jotai'
import { ExperimentVariant } from '../experiments/types'

export const cardVariantAtom = atom<ExperimentVariant>('A')

export const isExperimentsInitializedAtom = atom<boolean>(false)
