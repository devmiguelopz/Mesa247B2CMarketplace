export type ExperimentVariant = 'A' | 'B'

export interface Experiment {
  id: string
  name: string
  variants: ExperimentVariant[]
  defaultVariant: ExperimentVariant
}

export interface FeatureFlags {
  restaurantCardVariant: ExperimentVariant
  showDistanceInCard: boolean
  enableInfiniteScroll: boolean
}

export interface ExperimentAssignment {
  experimentId: string
  variant: ExperimentVariant
  assignedAt: string
}
