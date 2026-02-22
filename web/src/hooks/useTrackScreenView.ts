import { useEffect, useRef } from 'react'
import { screen } from '@/tracking'

export function useTrackScreenView(screenName: string, payload?: Record<string, unknown>) {
  const payloadRef = useRef(payload)

  useEffect(() => {
    screen(screenName, payloadRef.current)
  }, [screenName])
}
