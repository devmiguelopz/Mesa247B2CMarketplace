import { Experiment } from './types'

export const RESTAURANT_CARD_EXPERIMENT: Experiment = {
  id: 'restaurant-card-variant',
  name: 'Restaurant Card A/B Test',
  variants: ['A', 'B'],
  defaultVariant: 'A',
}

export const EXPERIMENTS: Experiment[] = [RESTAURANT_CARD_EXPERIMENT]

export const STORAGE_KEY_PREFIX = '@mesa247:experiment:'

export const DEFAULT_FEATURE_FLAGS = {
  restaurantCardVariant: 'A' as const,
  showDistanceInCard: true,
  enableInfiniteScroll: true,
}
