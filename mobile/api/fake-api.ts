import { Restaurant, RestaurantFilters, SortCriteria } from '../types/restaurant.types'
import { FakeApiParams, PaginatedResponse } from './types'
import { metrics } from '../observability'
import restaurantsData from './data/restaurants.json'

const restaurants: Restaurant[] = restaurantsData as Restaurant[]

let forceError = false

const delay = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const getRandomLatency = (): number => Math.floor(Math.random() * 400) + 200

const shouldSimulateError = (): boolean => {
  if (forceError) {
    forceError = false
    return true
  }
  return Math.random() < 0.05
}

export function setForceError(value: boolean) {
  forceError = value
}

const filterByQuery = (items: Restaurant[], query: string): Restaurant[] => {
  const lowerQuery = query.toLowerCase()
  return items.filter(
    (item) =>
      item.name.toLowerCase().includes(lowerQuery) ||
      item.description.toLowerCase().includes(lowerQuery) ||
      item.category.toLowerCase().includes(lowerQuery) ||
      item.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
  )
}

const applyFilters = (items: Restaurant[], filters: RestaurantFilters): Restaurant[] => {
  let filtered = [...items]

  if (filters.category) {
    filtered = filtered.filter(
      (item) => item.category.toLowerCase() === filters.category?.toLowerCase()
    )
  }

  if (filters.priceRange) {
    filtered = filtered.filter((item) => item.priceRange === filters.priceRange)
  }

  if (filters.minRating) {
    filtered = filtered.filter((item) => item.rating >= (filters.minRating ?? 0))
  }

  if (filters.tags && filters.tags.length > 0) {
    filtered = filtered.filter((item) =>
      filters.tags?.some((tag) => item.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase()))
    )
  }

  if (filters.isOpenNow) {
    filtered = filtered.filter((item) => item.isOpen)
  }

  return filtered
}

const sortItems = (items: Restaurant[], sort: SortCriteria): Restaurant[] => {
  const sorted = [...items]

  switch (sort) {
    case 'rating_desc':
      return sorted.sort((a, b) => b.rating - a.rating)
    case 'distance_asc':
      return sorted.sort((a, b) => a.distance - b.distance)
    case 'price_asc':
      return sorted.sort((a, b) => a.priceRange - b.priceRange)
    case 'price_desc':
      return sorted.sort((a, b) => b.priceRange - a.priceRange)
    case 'name_asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'newest':
      return sorted.sort((a, b) => {
        const numA = parseInt(a.id.replace('rest-', ''), 10)
        const numB = parseInt(b.id.replace('rest-', ''), 10)
        return numB - numA
      })
    default:
      return sorted
  }
}

const paginate = <T>(items: T[], page: number, pageSize: number): { data: T[]; total: number } => {
  const start = (page - 1) * pageSize
  const data = items.slice(start, start + pageSize)
  return { data, total: items.length }
}

export const fetchRestaurants = async (
  params: FakeApiParams = {}
): Promise<PaginatedResponse<Restaurant>> => {
  const start = Date.now()
  await delay(getRandomLatency())

  if (shouldSimulateError()) {
    metrics.increment('api.error', { endpoint: 'fetchRestaurants' })
    throw new Error('Simulated API error')
  }

  const { q = '', filters = {}, sort = 'rating_desc', page = 1, pageSize = 10 } = params

  let result = [...restaurants]

  if (q) {
    result = filterByQuery(result, q)
  }

  if (Object.keys(filters).length > 0) {
    result = applyFilters(result, filters)
  }

  result = sortItems(result, sort)

  const { data, total } = paginate(result, page, pageSize)

  metrics.timing('api.fetchRestaurants', Date.now() - start)

  return {
    data,
    meta: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  }
}

export const fetchRestaurantById = async (id: string): Promise<Restaurant> => {
  const start = Date.now()
  await delay(getRandomLatency())

  if (shouldSimulateError()) {
    metrics.increment('api.error', { endpoint: 'fetchRestaurantById' })
    throw new Error('Simulated API error')
  }

  const restaurant = restaurants.find((r) => r.id === id)

  if (!restaurant) {
    throw new Error(`Restaurant with id ${id} not found`)
  }

  metrics.timing('api.fetchRestaurantById', Date.now() - start)

  return restaurant
}

export const getCategories = (): string[] => {
  const categories = new Set(restaurants.map((r) => r.category))
  return Array.from(categories).sort()
}

export const getAllTags = (): string[] => {
  const tags = new Set(restaurants.flatMap((r) => r.tags))
  return Array.from(tags).sort()
}
