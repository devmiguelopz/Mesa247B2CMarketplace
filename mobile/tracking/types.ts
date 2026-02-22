export interface AnalyticsProvider {
  track(eventName: string, payload?: Record<string, unknown>): void
  identify(userId?: string): void
  screen(screenName: string, payload?: Record<string, unknown>): void
}

export type TrackingEvent =
  | 'SearchPerformed'
  | 'FilterApplied'
  | 'RestaurantViewed'
  | 'PageChanged'
  | 'SortChanged'
  | 'AppOpened'
  | 'CardTapped'
  | 'ExperimentExposed'
