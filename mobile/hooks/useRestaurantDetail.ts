import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { fetchRestaurantById } from '../api/fake-api'
import { restaurantKeys } from '../lib/query-keys'
import { analytics } from '../tracking'

export const useRestaurantDetail = (id: string) => {
  const query = useQuery({
    queryKey: restaurantKeys.detail(id),
    queryFn: () => fetchRestaurantById(id),
    staleTime: 10 * 60 * 1000,
    enabled: !!id,
  })

  useEffect(() => {
    if (query.data && id) {
      analytics.track('RestaurantViewed', {
        restaurantId: id,
        restaurantName: query.data.name,
        category: query.data.category,
      })
    }
  }, [id, query.data])

  return {
    restaurant: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    isError: query.isError,
    refetch: query.refetch,
  }
}
