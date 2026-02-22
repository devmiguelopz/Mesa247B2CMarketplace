import type { Logger } from './types'

const isDev = import.meta.env.DEV

export const logger: Logger = {
  info(message, context) {
    if (isDev) {
      console.info(`[INFO] ${message}`, context ?? '')
    }
  },
  warn(message, context) {
    console.warn(`[WARN] ${message}`, context ?? '')
  },
  error(message, error, context) {
    console.error(`[ERROR] ${message}`, error ?? '', context ?? '')
  },
}
