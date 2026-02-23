import { useQuery } from '@tanstack/react-query'
import { fetchFeaturedRestaurants } from '@/api/fake-api'
import { restaurantKeys } from '@/lib/query-keys'

export function useFeaturedRestaurants() {
  return useQuery({
    queryKey: restaurantKeys.featured(),
    queryFn: fetchFeaturedRestaurants,
    staleTime: 10 * 60 * 1000,
  })
}
