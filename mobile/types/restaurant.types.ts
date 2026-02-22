export interface DaySchedule {
  day: string
  open: string
  close: string
  isOpen: boolean
}

export interface Coordinates {
  lat: number
  lng: number
}

export interface Restaurant {
  id: string
  name: string
  slug: string
  description: string
  category: string
  tags: string[]
  priceRange: number
  rating: number
  reviewCount: number
  distance: number
  isOpen: boolean
  address: string
  phone: string
  imageUrl: string
  schedule: DaySchedule[]
  tenantId: string
  country: string
  currency: string
  timezone: string
  coordinates: Coordinates
}

export interface RestaurantFilters {
  category?: string
  priceRange?: number
  minRating?: number
  tags?: string[]
  isOpenNow?: boolean
}

export type SortCriteria = 'rating_desc' | 'distance_asc' | 'price_asc' | 'name_asc'
