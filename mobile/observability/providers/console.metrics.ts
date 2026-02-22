import { Metrics } from '../types'

export class ConsoleMetrics implements Metrics {
  private readonly prefix = '[Metrics]'

  timing(name: string, durationMs: number): void {
    console.log(this.prefix, 'TIMING:', name, `${durationMs}ms`)
  }

  increment(name: string, tags?: Record<string, string>): void {
    console.log(this.prefix, 'INCREMENT:', name, tags ?? '')
  }
}
