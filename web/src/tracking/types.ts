export interface AnalyticsProvider {
  track(eventName: string, payload?: Record<string, unknown>): void
  identify(userId?: string): void
  screen(screenName: string, payload?: Record<string, unknown>): void
}

export type TrackEventName =
  | 'SearchPerformed'
  | 'FilterApplied'
  | 'RestaurantViewed'
  | 'RestaurantCardClicked'
  | 'PageViewed'
  | 'ExperimentExposed'
  | 'LoadMoreClicked'
  | 'SortChanged'
