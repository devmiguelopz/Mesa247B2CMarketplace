import type { Experiment } from './types'

export const experiments: Experiment[] = [
  {
    name: 'restaurant_card_layout',
    variants: ['A', 'B'],
    description: 'A: Tarjeta compacta, B: Tarjeta extendida con mas informacion',
  },
]

export function getExperimentConfig(name: string): Experiment | undefined {
  return experiments.find((e) => e.name === name)
}
