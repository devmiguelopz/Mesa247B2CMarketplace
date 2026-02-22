import type { FakeApiParams } from '@/api/types'

export const restaurantKeys = {
  all: ['restaurants'] as const,
  lists: () => [...restaurantKeys.all, 'list'] as const,
  list: (params: FakeApiParams) => [...restaurantKeys.lists(), params] as const,
  details: () => [...restaurantKeys.all, 'detail'] as const,
  detail: (slug: string) => [...restaurantKeys.details(), slug] as const,
  featured: () => [...restaurantKeys.all, 'featured'] as const,
  tags: () => [...restaurantKeys.all, 'tags'] as const,
}
