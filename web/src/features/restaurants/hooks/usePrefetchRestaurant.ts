import { useQueryClient } from '@tanstack/react-query'
import { fetchRestaurantBySlug } from '@/api/fake-api'
import { restaurantKeys } from '@/lib/query-keys'
import { useCallback } from 'react'

export function usePrefetchRestaurant() {
  const queryClient = useQueryClient()

  const prefetch = useCallback(
    (slug: string) => {
      queryClient.prefetchQuery({
        queryKey: restaurantKeys.detail(slug),
        queryFn: () => fetchRestaurantBySlug(slug),
        staleTime: 10 * 60 * 1000,
      })
    },
    [queryClient]
  )

  return prefetch
}
