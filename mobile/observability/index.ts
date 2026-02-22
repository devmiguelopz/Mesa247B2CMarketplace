import { Logger, Metrics, ErrorReporter } from './types'
import { ConsoleLogger } from './providers/console.logger'
import { ConsoleMetrics } from './providers/console.metrics'
import { ConsoleErrorReporter } from './providers/console.error-reporter'

export const logger: Logger = new ConsoleLogger()
export const metrics: Metrics = new ConsoleMetrics()
export const errorReporter: ErrorReporter = new ConsoleErrorReporter()

export { Logger, Metrics, ErrorReporter } from './types'
