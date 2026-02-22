import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { fetchRestaurants } from '@/api/fake-api'
import { restaurantKeys } from '@/lib/query-keys'
import type { FakeApiParams } from '@/api/types'

export function useRestaurants(params: FakeApiParams) {
  return useQuery({
    queryKey: restaurantKeys.list(params),
    queryFn: () => fetchRestaurants(params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })
}
