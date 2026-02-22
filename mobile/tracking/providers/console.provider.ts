import { AnalyticsProvider } from '../types'

export class ConsoleProvider implements AnalyticsProvider {
  private readonly prefix = '[Analytics]'

  track(eventName: string, payload?: Record<string, unknown>): void {
    console.log(this.prefix, 'track:', eventName, payload ?? {})
  }

  identify(userId?: string): void {
    console.log(this.prefix, 'identify:', userId ?? 'anonymous')
  }

  screen(screenName: string, payload?: Record<string, unknown>): void {
    console.log(this.prefix, 'screen:', screenName, payload ?? {})
  }
}
