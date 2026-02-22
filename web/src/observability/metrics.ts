import type { Metrics } from './types'

const isDev = import.meta.env.DEV

export const metrics: Metrics = {
  timing(name, durationMs) {
    if (isDev) {
      console.log(`[METRIC:timing] ${name}: ${durationMs}ms`)
    }
  },
  increment(name, tags) {
    if (isDev) {
      console.log(`[METRIC:increment] ${name}`, tags ?? {})
    }
  },
}
