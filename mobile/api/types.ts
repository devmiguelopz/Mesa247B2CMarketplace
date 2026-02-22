import { Restaurant, RestaurantFilters, SortCriteria } from '../types/restaurant.types'

export interface FakeApiParams {
  q?: string
  filters?: RestaurantFilters
  sort?: SortCriteria
  page?: number
  pageSize?: number
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export type RestaurantListResponse = PaginatedResponse<Restaurant>

export interface RestaurantDetailResponse {
  data: Restaurant
}
