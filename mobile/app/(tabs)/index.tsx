import { useEffect, useState, useCallback } from 'react'
import { View, Text, RefreshControl, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { FlashList } from '@shopify/flash-list'
import { useAtom } from 'jotai'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRestaurants } from '../../features/restaurants/hooks/useRestaurants'
import { useFilters } from '../../features/filters/hooks/useFilters'
import { RestaurantCard } from '../../features/restaurants/components/RestaurantCard'
import { RestaurantCardSkeleton } from '../../features/restaurants/components/RestaurantCardSkeleton'
import { SearchBar } from '../../features/search/components/SearchBar'
import { EmptyState } from '../../components/EmptyState'
import { FilterSheet } from '../../features/filters/components/FilterSheet'
import { SortPicker } from '../../features/filters/components/SortPicker'
import { useExperiment } from '../../experiments/hooks/useExperiment'
import { RESTAURANT_CARD_EXPERIMENT } from '../../experiments/experiments.config'
import { isFilterSheetOpenAtom } from '../../atoms/filters.atom'
import { analytics } from '../../tracking'
import { Restaurant } from '../../types/restaurant.types'

export default function HomeScreen() {
  const insets = useSafeAreaInsets()
  const cardVariant = useExperiment(RESTAURANT_CARD_EXPERIMENT.id)
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useAtom(isFilterSheetOpenAtom)
  const [isSortPickerOpen, setIsSortPickerOpen] = useState(false)

  const {
    filters,
    sort,
    searchQuery,
    activeFiltersCount,
    applyFilters,
    applySort,
    clearFilters,
    setSearchQuery,
  } = useFilters()

  const {
    restaurants,
    totalCount,
    isLoading,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    isError,
  } = useRestaurants({
    q: searchQuery,
    filters,
    sort,
  })

  useEffect(() => {
    analytics.screen('RestaurantList')
  }, [])

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
      analytics.track('PageChanged', { action: 'load_more' })
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const renderItem = useCallback(
    ({ item }: { item: Restaurant }) => (
      <RestaurantCard restaurant={item} variant={cardVariant} showDistance />
    ),
    [cardVariant]
  )

  const keyExtractor = useCallback((item: Restaurant) => item.id, [])

  const renderFooter = () => {
    if (!isFetchingNextPage) return null
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#FF6B35" />
      </View>
    )
  }

  const renderEmpty = () => {
    if (isLoading) return null
    return <EmptyState />
  }

  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      {Array.from({ length: 5 }).map((_, index) => (
        <RestaurantCardSkeleton
          key={index}
          variant={cardVariant === 'B' ? 'extended' : 'compact'}
        />
      ))}
    </View>
  )

  if (isError) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error al cargar</Text>
          <Text style={styles.errorMessage}>No pudimos cargar los restaurantes</Text>
          <Pressable style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </Pressable>
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Mesa247</Text>
        <Text style={styles.subtitle}>Encuentra tu restaurante ideal</Text>
      </View>

      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      <View style={styles.controls}>
        <Pressable
          style={[styles.filterButton, activeFiltersCount > 0 && styles.filterButtonActive]}
          onPress={() => setIsFilterSheetOpen(true)}
        >
          <Text
            style={[
              styles.filterButtonText,
              activeFiltersCount > 0 && styles.filterButtonTextActive,
            ]}
          >
            Filtros {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ''}
          </Text>
        </Pressable>
        <Pressable style={styles.sortButton} onPress={() => setIsSortPickerOpen(true)}>
          <Text style={styles.sortButtonText}>Ordenar</Text>
        </Pressable>
        {totalCount > 0 && <Text style={styles.resultCount}>{totalCount} resultados</Text>}
      </View>

      {isLoading ? (
        renderLoading()
      ) : (
        <FlashList
          data={restaurants}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          drawDistance={300}
          getItemType={() => (cardVariant === 'B' ? 'extended' : 'compact')}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 16 }]}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isFetchingNextPage}
              onRefresh={refetch}
              tintColor="#FF6B35"
            />
          }
        />
      )}

      <FilterSheet
        visible={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        filters={filters}
        onApply={applyFilters}
        onClear={clearFilters}
      />

      <SortPicker
        visible={isSortPickerOpen}
        onClose={() => setIsSortPickerOpen(false)}
        currentSort={sort}
        onSelect={applySort}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FF6B35',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  filterButtonActive: {
    backgroundColor: '#FF6B35',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  sortButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  sortButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  resultCount: {
    marginLeft: 'auto',
    fontSize: 13,
    color: '#888',
  },
  listContent: {
    paddingTop: 8,
  },
  loadingContainer: {
    flex: 1,
    paddingTop: 8,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderCurve: 'continuous',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})
