export type ExperimentVariant = 'A' | 'B'
export type ExperimentName = 'restaurant_card_layout'

export interface Experiment {
  name: ExperimentName
  variants: ExperimentVariant[]
  description: string
}

export interface ExperimentAssignment {
  experiment: ExperimentName
  variant: ExperimentVariant
  assignedAt: number
}
