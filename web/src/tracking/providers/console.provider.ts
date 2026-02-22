import type { AnalyticsProvider } from '../types'

export const consoleProvider: AnalyticsProvider = {
  track(eventName, payload) {
    console.log('[Analytics:track]', eventName, payload ?? {})
  },
  identify(userId) {
    console.log('[Analytics:identify]', userId ?? 'anonymous')
  },
  screen(screenName, payload) {
    console.log('[Analytics:screen]', screenName, payload ?? {})
  },
}
