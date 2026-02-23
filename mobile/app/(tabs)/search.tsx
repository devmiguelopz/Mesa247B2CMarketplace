import { useEffect, useState, useCallback } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native'
import { FlashList } from '@shopify/flash-list'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRestaurants } from '../../features/restaurants/hooks/useRestaurants'
import { useDebounce } from '../../hooks/useDebounce'
import { RestaurantCard } from '../../features/restaurants/components/RestaurantCard'
import { RestaurantCardSkeleton } from '../../features/restaurants/components/RestaurantCardSkeleton'
import { SearchBar } from '../../features/search/components/SearchBar'
import { EmptyState } from '../../components/EmptyState'
import { useExperiment } from '../../experiments/hooks/useExperiment'
import { RESTAURANT_CARD_EXPERIMENT } from '../../experiments/experiments.config'
import { analytics } from '../../tracking'
import { Restaurant } from '../../types/restaurant.types'

export default function SearchScreen() {
  const insets = useSafeAreaInsets()
  const cardVariant = useExperiment(RESTAURANT_CARD_EXPERIMENT.id)
  const [searchInput, setSearchInput] = useState('')
  const debouncedQuery = useDebounce(searchInput, 400)

  const {
    restaurants,
    totalCount,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useRestaurants({
    q: debouncedQuery,
  })

  useEffect(() => {
    analytics.screen('SearchScreen')
  }, [])

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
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
    if (!debouncedQuery) {
      return (
        <EmptyState
          title="Busca restaurantes"
          message="Escribe el nombre de un restaurante, categoria o tipo de comida"
        />
      )
    }
    return (
      <EmptyState
        title="Sin resultados"
        message={`No encontramos restaurantes para "${debouncedQuery}"`}
      />
    )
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

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Buscar</Text>
      </View>

      <SearchBar
        value={searchInput}
        onChangeText={setSearchInput}
        placeholder="Buscar por nombre, categoria..."
        debounceDelay={0}
      />

      {debouncedQuery && totalCount > 0 && (
        <Text style={styles.resultCount}>
          {totalCount} resultado{totalCount !== 1 ? 's' : ''} para "{debouncedQuery}"
        </Text>
      )}

      {isError && debouncedQuery ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error al buscar</Text>
          <Text style={styles.errorMessage}>No pudimos completar la busqueda</Text>
          <Pressable style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </Pressable>
        </View>
      ) : isLoading && debouncedQuery ? (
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
        />
      )}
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
    color: '#1a1a1a',
  },
  resultCount: {
    paddingHorizontal: 16,
    paddingVertical: 8,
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
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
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
