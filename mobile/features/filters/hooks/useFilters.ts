import { useAtom } from 'jotai'
import { useCallback } from 'react'
import {
  filtersAtom,
  sortAtom,
  searchQueryAtom,
  activeFiltersCountAtom,
} from '../../../atoms/filters.atom'
import { RestaurantFilters, SortCriteria } from '../../../types/restaurant.types'
import { analytics } from '../../../tracking'
import { logger } from '../../../observability'

export const useFilters = () => {
  const [filters, setFilters] = useAtom(filtersAtom)
  const [sort, setSort] = useAtom(sortAtom)
  const [searchQuery, setSearchQuery] = useAtom(searchQueryAtom)
  const [activeFiltersCount] = useAtom(activeFiltersCountAtom)

  const applyFilters = useCallback(
    (newFilters: RestaurantFilters) => {
      setFilters(newFilters)
      analytics.track('FilterApplied', { filters: newFilters })
      logger.info('Filters applied', { filters: newFilters })
    },
    [setFilters]
  )

  const applySort = useCallback(
    (newSort: SortCriteria) => {
      setSort(newSort)
      analytics.track('SortChanged', { sort: newSort })
      logger.info('Sort changed', { sort: newSort })
    },
    [setSort]
  )

  const clearFilters = useCallback(() => {
    setFilters({})
  }, [setFilters])

  const updateFilter = useCallback(
    <K extends keyof RestaurantFilters>(key: K, value: RestaurantFilters[K]) => {
      setFilters((prev) => {
        const updated = { ...prev, [key]: value }
        if (value === undefined || value === null) {
          delete updated[key]
        }
        return updated
      })
    },
    [setFilters]
  )

  return {
    filters,
    sort,
    searchQuery,
    activeFiltersCount,
    applyFilters,
    applySort,
    clearFilters,
    updateFilter,
    setSearchQuery,
  }
}
