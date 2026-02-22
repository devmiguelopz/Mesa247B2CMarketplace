import { atom } from 'jotai'
import type { RestaurantFilters, SortCriteria } from '@/types/restaurant.types'

export const searchQueryAtom = atom<string>('')
export const activeFiltersAtom = atom<RestaurantFilters>({})
export const activeSortAtom = atom<SortCriteria>('rating_desc')
export const isFiltersSheetOpenAtom = atom<boolean>(false)
export const currentPageAtom = atom<number>(1)
