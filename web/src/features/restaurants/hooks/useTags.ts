import { useQuery } from '@tanstack/react-query'
import { fetchAllTags } from '@/api/fake-api'
import { restaurantKeys } from '@/lib/query-keys'

export function useTags() {
  return useQuery({
    queryKey: restaurantKeys.tags(),
    queryFn: fetchAllTags,
    staleTime: 10 * 60 * 1000,
  })
}
