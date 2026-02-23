import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { fetchRestaurantById } from '../../../api/fake-api'
import { restaurantKeys } from '../../../lib/query-keys'
import { analytics } from '../../../tracking'
import { logger } from '../../../observability'

export const useRestaurantDetail = (id: string) => {
  const query = useQuery({
    queryKey: restaurantKeys.detail(id),
    queryFn: () => fetchRestaurantById(id),
    staleTime: 10 * 60 * 1000,
    enabled: !!id,
  })

  const trackedIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (query.data && id && trackedIdRef.current !== id) {
      trackedIdRef.current = id
      analytics.track('RestaurantViewed', {
        restaurantId: id,
        restaurantName: query.data.name,
        category: query.data.category,
      })
      logger.info('Restaurant detail loaded', {
        restaurantId: id,
        restaurantName: query.data.name,
      })
    }
  }, [id, query.data])

  useEffect(() => {
    if (query.isError && query.error) {
      logger.warn('Failed to fetch restaurant detail', {
        error: query.error.message,
        restaurantId: id,
      })
    }
  }, [query.isError, query.error, id])

  return {
    restaurant: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    isError: query.isError,
    refetch: query.refetch,
  }
}
