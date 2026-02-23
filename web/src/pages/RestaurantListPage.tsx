import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAtom } from 'jotai'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import {
  RestaurantCard,
  RestaurantCardSkeletonGrid,
  SearchBar,
  FiltersSheet,
  ActiveFiltersDisplay,
  SortSelector,
  EmptyState,
  ErrorState,
  ThemeToggle,
} from '@/components'
import { useRestaurants, useFeaturedRestaurants, useTrackEvent, useTrackScreenView } from '@/hooks'
import { searchQueryAtom, activeFiltersAtom, activeSortAtom } from '@/lib/atoms'
import type { FakeApiParams } from '@/api/types'
import type { RestaurantFilters, SortCriteria, RestaurantCategory } from '@/types/restaurant.types'

const PAGE_SIZE = 12

function parseFiltersFromUrl(searchParams: URLSearchParams): RestaurantFilters {
  const filters: RestaurantFilters = {}

  const category = searchParams.get('category')
  if (category) {
    filters.category = category.split(',') as RestaurantCategory[]
  }

  const priceRange = searchParams.get('priceRange')
  if (priceRange) {
    filters.priceRange = priceRange.split(',').map(Number)
  }

  const minRating = searchParams.get('minRating')
  if (minRating) {
    filters.minRating = parseFloat(minRating)
  }

  const tags = searchParams.get('tags')
  if (tags) {
    filters.tags = tags.split(',')
  }

  const isOpen = searchParams.get('isOpen')
  if (isOpen === 'true') {
    filters.isOpen = true
  }

  return filters
}

function buildSearchParams(
  q: string,
  filters: RestaurantFilters,
  sort: SortCriteria
): URLSearchParams {
  const params = new URLSearchParams()

  if (q) params.set('q', q)
  if (filters.category?.length) params.set('category', filters.category.join(','))
  if (filters.priceRange?.length) params.set('priceRange', filters.priceRange.join(','))
  if (filters.minRating) params.set('minRating', filters.minRating.toString())
  if (filters.tags?.length) params.set('tags', filters.tags.join(','))
  if (filters.isOpen) params.set('isOpen', 'true')
  if (sort !== 'rating_desc') params.set('sort', sort)

  return params
}

export function RestaurantListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useAtom(searchQueryAtom)
  const [activeFilters, setActiveFilters] = useAtom(activeFiltersAtom)
  const [activeSort, setActiveSort] = useAtom(activeSortAtom)
  const isInitialized = useRef(false)
  const trackEvent = useTrackEvent()
  useTrackScreenView('RestaurantList')

  useEffect(() => {
    if (isInitialized.current) return
    isInitialized.current = true

    const q = searchParams.get('q') || ''
    const sort = (searchParams.get('sort') as SortCriteria) || 'rating_desc'
    const filters = parseFiltersFromUrl(searchParams)

    setSearchQuery(q)
    setActiveFilters(filters)
    setActiveSort(sort)
  }, [searchParams, setSearchQuery, setActiveFilters, setActiveSort])

  useEffect(() => {
    const newParams = buildSearchParams(searchQuery, activeFilters, activeSort)
    setSearchParams(newParams, { replace: true })
  }, [searchQuery, activeFilters, activeSort, setSearchParams])

  const queryParams: Omit<FakeApiParams, 'page'> = useMemo(
    () => ({
      q: searchQuery || undefined,
      filters: Object.keys(activeFilters).length > 0 ? activeFilters : undefined,
      sort: activeSort,
      pageSize: PAGE_SIZE,
    }),
    [searchQuery, activeFilters, activeSort]
  )

  const { data, isLoading, isError, refetch, isFetchingNextPage, fetchNextPage, hasNextPage } =
    useRestaurants(queryParams)
  const { data: featuredRestaurants } = useFeaturedRestaurants()

  const allRestaurants = data?.pages.flatMap((p) => p.data) ?? []
  const totalResults = data?.pages[0]?.meta.total ?? 0
  const hasActiveSearch = !!(searchQuery || Object.keys(activeFilters).length > 0)

  const prevSearchQueryRef = useRef(searchQuery)
  useEffect(() => {
    if (searchQuery.trim() && searchQuery !== prevSearchQueryRef.current && !isLoading && data) {
      trackEvent('SearchPerformed', {
        query: searchQuery,
        resultsCount: data.pages[0]?.meta.total,
      })
    }
    prevSearchQueryRef.current = searchQuery
  }, [searchQuery, isLoading, data, trackEvent])

  const handleLoadMore = () => {
    fetchNextPage()
    trackEvent('LoadMoreClicked', { page: (data?.pages.length ?? 0) + 1 })
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
  }

  const handleSortChange = (value: SortCriteria) => {
    setActiveSort(value)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-gradient-to-br from-brand-500 via-brand-600 to-accent-500 pb-8 pt-12">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="absolute right-4 top-4 z-10">
          <ThemeToggle />
        </div>
        <div className="container relative mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="mb-2 text-4xl font-bold text-white md:text-5xl">Mesa247</h1>
            <p className="mb-8 text-lg text-white/80">Descubre los mejores restaurantes de Lima</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mx-auto max-w-2xl"
          >
            <SearchBar value={searchQuery} onChange={handleSearchChange} className="shadow-lg" />
          </motion.div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <FiltersSheet />
            <SortSelector value={activeSort} onChange={handleSortChange} />
          </div>
          <p className="text-sm text-muted-foreground">
            {isLoading ? (
              'Cargando...'
            ) : (
              <>
                Mostrando{' '}
                <span className="font-medium text-foreground">{allRestaurants.length}</span> de{' '}
                <span className="font-medium text-foreground">{totalResults}</span> restaurantes
              </>
            )}
          </p>
        </div>

        <ActiveFiltersDisplay />

        {!hasActiveSearch && featuredRestaurants && featuredRestaurants.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="mb-4 text-xl font-bold">Destacados</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredRestaurants.slice(0, 3).map((restaurant, index) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} index={index} />
              ))}
            </div>
          </motion.section>
        )}

        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <RestaurantCardSkeletonGrid count={6} />
          </div>
        ) : allRestaurants.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {allRestaurants.map((restaurant, index) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} index={index} />
              ))}
            </div>

            {hasNextPage && (
              <div className="mt-10 flex justify-center">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleLoadMore}
                  disabled={isFetchingNextPage}
                  className="min-w-[200px]"
                >
                  {isFetchingNextPage ? 'Cargando...' : 'Cargar mas'}
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t bg-muted/50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Mesa247 - Tu guia gastronomica en Lima</p>
        </div>
      </footer>
    </div>
  )
}
