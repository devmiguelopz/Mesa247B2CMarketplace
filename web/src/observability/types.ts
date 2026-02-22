export interface Logger {
  info(message: string, context?: Record<string, unknown>): void
  warn(message: string, context?: Record<string, unknown>): void
  error(message: string, error?: Error, context?: Record<string, unknown>): void
}

export interface Metrics {
  timing(name: string, durationMs: number): void
  increment(name: string, tags?: Record<string, string>): void
}

export interface ErrorReporter {
  captureException(error: Error, context?: Record<string, unknown>): void
  captureMessage(message: string, level?: 'info' | 'warning' | 'error'): void
}
