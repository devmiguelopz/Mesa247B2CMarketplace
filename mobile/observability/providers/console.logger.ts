import { Logger } from '../types'

export class ConsoleLogger implements Logger {
  private readonly prefix = '[Logger]'

  info(message: string, context?: Record<string, unknown>): void {
    console.log(this.prefix, 'INFO:', message, context ?? '')
  }

  warn(message: string, context?: Record<string, unknown>): void {
    console.warn(this.prefix, 'WARN:', message, context ?? '')
  }

  error(message: string, error?: Error, context?: Record<string, unknown>): void {
    console.error(this.prefix, 'ERROR:', message, error?.message ?? '', context ?? '')
  }
}
