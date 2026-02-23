import type { FakeApiParams, PaginatedResponse } from './types'
import type { Restaurant } from '@/types/restaurant.types'
import restaurants from './data/restaurants.json'
import { metrics } from '@/observability'

const MIN_LATENCY = 200
const MAX_LATENCY = 600
const ERROR_PROBABILITY = 0.05
let forceError = false

function simulateRequest<T>(data: T): Promise<T> {
  return new Promise((resolve, reject) => {
    const latency = MIN_LATENCY + Math.random() * (MAX_LATENCY - MIN_LATENCY)
    setTimeout(() => {
      if (forceError || Math.random() < ERROR_PROBABILITY) {
        forceError = false
        reject(new Error('API_ERROR: Simulated network failure'))
        return
      }
      resolve(data)
    }, latency)
  })
}

export function setForceError(value: boolean) {
  forceError = value
}

function filterRestaurants(data: Restaurant[], params: FakeApiParams): Restaurant[] {
  let result = [...data]

  if (params.q) {
    const q = params.q.toLowerCase()
    result = result.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)) ||
        r.address.toLowerCase().includes(q)
    )
  }

  if (params.filters?.category?.length) {
    result = result.filter((r) => params.filters!.category!.includes(r.category))
  }

  if (params.filters?.priceRange?.length) {
    result = result.filter((r) => params.filters!.priceRange!.includes(r.priceRange))
  }

  if (params.filters?.minRating !== undefined) {
    result = result.filter((r) => r.rating >= params.filters!.minRating!)
  }

  if (params.filters?.tags?.length) {
    result = result.filter((r) => params.filters!.tags!.some((tag) => r.tags.includes(tag)))
  }

  if (params.filters?.isOpen === true) {
    result = result.filter((r) => r.isOpen)
  }

  return result
}

function sortRestaurants(data: Restaurant[], sort?: string): Restaurant[] {
  const result = [...data]
  switch (sort) {
    case 'rating_desc':
      return result.sort((a, b) => b.rating - a.rating)
    case 'distance_asc':
      return result.sort((a, b) => a.distance - b.distance)
    case 'price_asc':
      return result.sort((a, b) => a.priceRange - b.priceRange)
    case 'price_desc':
      return result.sort((a, b) => b.priceRange - a.priceRange)
    case 'name_asc':
      return result.sort((a, b) => a.name.localeCompare(b.name))
    case 'newest':
      return result.sort((a, b) => b.id.localeCompare(a.id))
    default:
      return result.sort(
        (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating
      )
  }
}

export async function fetchRestaurants(
  params: FakeApiParams = {}
): Promise<PaginatedResponse<Restaurant>> {
  const start = performance.now()
  const page = params.page ?? 1
  const pageSize = params.pageSize ?? 12

  let filtered = filterRestaurants(restaurants as Restaurant[], params)
  filtered = sortRestaurants(filtered, params.sort)

  const total = filtered.length
  const totalPages = Math.ceil(total / pageSize)
  const sliceStart = (page - 1) * pageSize
  const data = filtered.slice(sliceStart, sliceStart + pageSize)

  const result = await simulateRequest({
    data,
    meta: { page, pageSize, total, totalPages },
  })
  metrics.timing('api.fetchRestaurants', performance.now() - start)
  return result
}

export async function fetchRestaurantBySlug(slug: string): Promise<Restaurant> {
  const start = performance.now()
  const restaurant = (restaurants as Restaurant[]).find((r) => r.slug === slug)
  if (!restaurant) {
    throw new Error(`Restaurant not found: ${slug}`)
  }
  const result = await simulateRequest(restaurant)
  metrics.timing('api.fetchRestaurantBySlug', performance.now() - start)
  return result
}

export async function fetchFeaturedRestaurants(): Promise<Restaurant[]> {
  const start = performance.now()
  const featured = (restaurants as Restaurant[]).filter((r) => r.featured)
  const result = await simulateRequest(featured)
  metrics.timing('api.fetchFeaturedRestaurants', performance.now() - start)
  return result
}

export async function fetchAllTags(): Promise<string[]> {
  const start = performance.now()
  const tagsSet = new Set<string>()
  ;(restaurants as Restaurant[]).forEach((r) => {
    r.tags.forEach((tag) => tagsSet.add(tag))
  })
  const result = await simulateRequest(Array.from(tagsSet).sort())
  metrics.timing('api.fetchAllTags', performance.now() - start)
  return result
}
