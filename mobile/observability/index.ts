import { Logger, Metrics, ErrorReporter } from './types'
import { ConsoleLogger } from './providers/console.logger'
import { ConsoleMetrics } from './providers/console.metrics'
import { ConsoleErrorReporter } from './providers/console.error-reporter'

export let logger: Logger = new ConsoleLogger()
export let metrics: Metrics = new ConsoleMetrics()
export let errorReporter: ErrorReporter = new ConsoleErrorReporter()

export const setLogger = (impl: Logger) => {
  logger = impl
}

export const setMetrics = (impl: Metrics) => {
  metrics = impl
}

export const setErrorReporter = (impl: ErrorReporter) => {
  errorReporter = impl
}

export { Logger, Metrics, ErrorReporter } from './types'
