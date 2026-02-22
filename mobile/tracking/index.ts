import { AnalyticsProvider, TrackingEvent } from './types'
import { ConsoleProvider } from './providers/console.provider'

let activeProvider: AnalyticsProvider = new ConsoleProvider()

export const setProvider = (provider: AnalyticsProvider): void => {
  activeProvider = provider
}

export const track = (eventName: TrackingEvent, payload?: Record<string, unknown>): void => {
  activeProvider.track(eventName, payload)
}

export const identify = (userId?: string): void => {
  activeProvider.identify(userId)
}

export const screen = (screenName: string, payload?: Record<string, unknown>): void => {
  activeProvider.screen(screenName, payload)
}

export const analytics = {
  track,
  identify,
  screen,
  setProvider,
}
