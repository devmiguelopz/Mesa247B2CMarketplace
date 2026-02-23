export type DayName =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export interface DaySchedule {
  day: DayName
  open: string
  close: string
  isOpen: boolean
}

export interface Coordinates {
  lat: number
  lng: number
}

export type RestaurantCategory =
  | 'peruvian'
  | 'japanese'
  | 'italian'
  | 'chinese'
  | 'fast-food'
  | 'seafood'
  | 'vegetarian'
  | 'steakhouse'
  | 'cafe'
  | 'bakery'
  | 'pizza'
  | 'mexican'

export interface Restaurant {
  id: string
  name: string
  slug: string
  description: string
  category: RestaurantCategory
  tags: string[]
  priceRange: 1 | 2 | 3 | 4
  rating: number
  reviewCount: number
  distance: number
  isOpen: boolean
  address: string
  phone: string
  imageUrl: string
  coverImageUrl: string
  schedule: DaySchedule[]
  tenantId: string
  country: string
  currency: string
  timezone: string
  coordinates: Coordinates
  featured?: boolean
  deliveryTime?: number
  minimumOrder?: number
}

export interface RestaurantFilters {
  category?: RestaurantCategory
  priceRange?: 1 | 2 | 3 | 4
  minRating?: number
  tags?: string[]
  isOpenNow?: boolean
}

export type SortCriteria =
  | 'rating_desc'
  | 'distance_asc'
  | 'price_asc'
  | 'price_desc'
  | 'name_asc'
  | 'newest'

export const CATEGORY_LABELS: Record<RestaurantCategory, string> = {
  peruvian: 'Peruana',
  japanese: 'Japonesa',
  italian: 'Italiana',
  chinese: 'China',
  'fast-food': 'Comida Rapida',
  seafood: 'Mariscos',
  vegetarian: 'Vegetariana',
  steakhouse: 'Carnes',
  cafe: 'Cafe',
  bakery: 'Panaderia',
  pizza: 'Pizza',
  mexican: 'Mexicana',
}

export const PRICE_RANGE_LABELS: Record<number, string> = {
  1: 'S/ 20-40',
  2: 'S/ 40-80',
  3: 'S/ 80-150',
  4: 'S/ 150+',
}

export const SORT_OPTIONS: { value: SortCriteria; label: string }[] = [
  { value: 'rating_desc', label: 'Mejor valorados' },
  { value: 'distance_asc', label: 'Mas cercanos' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'name_asc', label: 'Nombre A-Z' },
  { value: 'newest', label: 'Mas recientes' },
]

export const DAY_LABELS: Record<DayName, string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miercoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sabado',
  sunday: 'Domingo',
}
