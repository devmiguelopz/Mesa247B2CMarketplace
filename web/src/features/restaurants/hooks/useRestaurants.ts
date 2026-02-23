import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchRestaurants } from '@/api/fake-api'
import { restaurantKeys } from '@/lib/query-keys'
import type { FakeApiParams } from '@/api/types'

type InfiniteRestaurantsParams = Omit<FakeApiParams, 'page'>

export function useRestaurants(params: InfiniteRestaurantsParams) {
  return useInfiniteQuery({
    queryKey: restaurantKeys.list(params),
    queryFn: ({ pageParam }) => fetchRestaurants({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { page, totalPages } = lastPage.meta
      return page < totalPages ? page + 1 : undefined
    },
    staleTime: 5 * 60 * 1000,
  })
}
