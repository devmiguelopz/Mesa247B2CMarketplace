import { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native'
import { useAtomValue } from 'jotai'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRestaurants } from '../../hooks/useRestaurants'
import { useDebounce } from '../../hooks/useDebounce'
import { RestaurantCard } from '../../components/RestaurantCard'
import { SearchBar } from '../../components/SearchBar'
import { LoadingCard } from '../../components/LoadingCard'
import { EmptyState } from '../../components/EmptyState'
import { restaurantCardVariantAtom } from '../../experiments/atoms'
import { analytics } from '../../tracking'
import { Restaurant } from '../../types/restaurant.types'

const ITEM_HEIGHT_COMPACT = 112
const ITEM_HEIGHT_EXTENDED = 300

export default function SearchScreen() {
  const insets = useSafeAreaInsets()
  const cardVariant = useAtomValue(restaurantCardVariantAtom)
  const [searchInput, setSearchInput] = useState('')
  const debouncedQuery = useDebounce(searchInput, 400)

  const {
    restaurants,
    totalCount,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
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

  const getItemLayout = useCallback(
    (_data: ArrayLike<Restaurant> | null | undefined, index: number) => {
      const itemHeight = cardVariant === 'B' ? ITEM_HEIGHT_EXTENDED : ITEM_HEIGHT_COMPACT
      return { length: itemHeight, offset: itemHeight * index, index }
    },
    [cardVariant]
  )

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
        <LoadingCard key={index} variant={cardVariant === 'B' ? 'extended' : 'compact'} />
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

      {isLoading && debouncedQuery ? (
        renderLoading()
      ) : (
        <FlatList
          data={restaurants}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 16 },
          ]}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          windowSize={10}
          maxToRenderPerBatch={10}
          initialNumToRender={10}
          removeClippedSubviews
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
})
