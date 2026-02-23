import { ErrorReporter } from '../types'

export class ConsoleErrorReporter implements ErrorReporter {
  private readonly prefix = '[ErrorReporter]'

  captureException(error: Error, context?: Record<string, unknown>): void {
    console.error(this.prefix, 'EXCEPTION:', error.message, error.stack, context ?? '')
  }

  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info'): void {
    const logMethod =
      level === 'error' ? console.error : level === 'warning' ? console.warn : console.log
    logMethod(this.prefix, level.toUpperCase(), message)
  }
}
