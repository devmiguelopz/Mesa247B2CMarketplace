import { useQuery } from '@tanstack/react-query'
import { fetchRestaurantBySlug } from '@/api/fake-api'
import { restaurantKeys } from '@/lib/query-keys'

export function useRestaurantDetail(slug: string) {
  return useQuery({
    queryKey: restaurantKeys.detail(slug),
    queryFn: () => fetchRestaurantBySlug(slug),
    staleTime: 10 * 60 * 1000,
    enabled: !!slug,
  })
}
