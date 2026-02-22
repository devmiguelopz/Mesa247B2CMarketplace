import { atom } from 'jotai'
import { RestaurantFilters, SortCriteria } from '../types/restaurant.types'

export const filtersAtom = atom<RestaurantFilters>({})

export const sortAtom = atom<SortCriteria>('rating_desc')

export const searchQueryAtom = atom<string>('')

export const activeFiltersCountAtom = atom<number>((get) => {
  const filters = get(filtersAtom)
  let count = 0

  if (filters.category) count++
  if (filters.priceRange) count++
  if (filters.minRating) count++
  if (filters.tags && filters.tags.length > 0) count++
  if (filters.isOpenNow) count++

  return count
})

export const isFilterSheetOpenAtom = atom<boolean>(false)
