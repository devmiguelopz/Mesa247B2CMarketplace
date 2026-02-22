import type { AnalyticsProvider, TrackEventName } from './types'
import { consoleProvider } from './providers/console.provider'

let _provider: AnalyticsProvider = consoleProvider

export function setAnalyticsProvider(provider: AnalyticsProvider) {
  _provider = provider
}

export function track(eventName: TrackEventName, payload?: Record<string, unknown>) {
  _provider.track(eventName, payload)
}

export function identify(userId?: string) {
  _provider.identify(userId)
}

export function screen(screenName: string, payload?: Record<string, unknown>) {
  _provider.screen(screenName, payload)
}
