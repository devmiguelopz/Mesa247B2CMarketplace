import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { fetchRestaurants } from '../../../api/fake-api'
import { FakeApiParams, PaginatedResponse } from '../../../api/types'
import { Restaurant, RestaurantFilters, SortCriteria } from '../../../types/restaurant.types'
import { restaurantKeys } from '../../../lib/query-keys'
import { analytics } from '../../../tracking'
import { logger } from '../../../observability'

interface UseRestaurantsParams {
  q?: string
  filters?: RestaurantFilters
  sort?: SortCriteria
  pageSize?: number
}

export const useRestaurants = (params: UseRestaurantsParams = {}) => {
  const { q = '', filters = {}, sort = 'rating_desc', pageSize = 10 } = params
  const prevQueryRef = useRef<string>(q)

  const queryParams: FakeApiParams = {
    q,
    filters,
    sort,
    pageSize,
  }

  useEffect(() => {
    if (q && q !== prevQueryRef.current) {
      analytics.track('SearchPerformed', { query: q })
      logger.info('Search performed', { query: q })
      prevQueryRef.current = q
    }
  }, [q])

  const query = useInfiniteQuery<PaginatedResponse<Restaurant>>({
    queryKey: restaurantKeys.list(queryParams),
    queryFn: ({ pageParam }) =>
      fetchRestaurants({
        ...queryParams,
        page: pageParam as number,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.page < lastPage.meta.totalPages) {
        return lastPage.meta.page + 1
      }
      return undefined
    },
    placeholderData: keepPreviousData,
  })

  useEffect(() => {
    if (query.isError && query.error) {
      logger.warn('Failed to fetch restaurants', {
        error: query.error.message,
        query: q,
        filters,
        sort,
      })
    }
  }, [query.isError, query.error, q, filters, sort])

  const restaurants = query.data?.pages.flatMap((page) => page.data) ?? []
  const totalCount = query.data?.pages[0]?.meta.total ?? 0

  return {
    restaurants,
    totalCount,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
    error: query.error,
    isError: query.isError,
  }
}
