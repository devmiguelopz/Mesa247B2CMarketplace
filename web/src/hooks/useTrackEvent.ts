import { useCallback } from 'react'
import { track } from '@/tracking'
import type { TrackEventName } from '@/tracking/types'

export function useTrackEvent() {
  return useCallback((eventName: TrackEventName, payload?: Record<string, unknown>) => {
    track(eventName, payload)
  }, [])
}
