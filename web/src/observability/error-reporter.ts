import type { ErrorReporter } from './types'

export const errorReporter: ErrorReporter = {
  captureException(error, context) {
    console.error('[ErrorReporter:captureException]', error, context ?? {})
  },
  captureMessage(message, level = 'error') {
    console.log(`[ErrorReporter:captureMessage:${level}]`, message)
  },
}
