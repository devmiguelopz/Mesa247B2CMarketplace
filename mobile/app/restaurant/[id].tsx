import { useEffect } from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator } from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { Image } from 'expo-image'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRestaurantDetail } from '../../features/restaurants/hooks/useRestaurantDetail'
import { CATEGORY_LABELS, DAY_LABELS, DayName } from '../../types/restaurant.types'
import {
  formatCurrency,
  formatRating,
  formatDistance,
  formatPriceRange,
  formatReviewCount,
  formatScheduleTime,
} from '../../lib/format'
import { analytics } from '../../tracking'

const COUNTRY_LOCALE_MAP: Record<string, string> = {
  PE: 'es-PE',
  CO: 'es-CO',
  MX: 'es-MX',
  US: 'en-US',
}

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const insets = useSafeAreaInsets()

  const { restaurant, isLoading, isError, refetch } = useRestaurantDetail(id ?? '')

  useEffect(() => {
    if (id) {
      analytics.screen('RestaurantDetail', { restaurantId: id })
    }
  }, [id])

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    )
  }

  if (isError || !restaurant) {
    return (
      <View style={[styles.errorContainer, { paddingTop: insets.top + 60 }]}>
        <Text style={styles.errorTitle}>No encontrado</Text>
        <Text style={styles.errorMessage}>No pudimos cargar este restaurante</Text>
        <Pressable style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Reintentar</Text>
        </Pressable>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Volver</Text>
        </Pressable>
      </View>
    )
  }

  const locale = COUNTRY_LOCALE_MAP[restaurant.country] ?? 'es-PE'
  const categoryLabel = CATEGORY_LABELS[restaurant.category] ?? restaurant.category

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Image
        source={{ uri: restaurant.coverImageUrl ?? restaurant.imageUrl }}
        style={styles.heroImage}
        contentFit="cover"
        transition={300}
      />

      <View style={styles.content}>
        <View style={styles.headerSection}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{restaurant.name}</Text>
            <View style={[styles.statusBadge, restaurant.isOpen ? styles.open : styles.closed]}>
              <Text
                style={[styles.statusText, restaurant.isOpen ? styles.openText : styles.closedText]}
              >
                {restaurant.isOpen ? 'Abierto' : 'Cerrado'}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.ratingContainer}>
              <Text style={styles.star}>*</Text>
              <Text style={styles.rating}>{formatRating(restaurant.rating)}</Text>
              <Text style={styles.reviewCount}>
                ({formatReviewCount(restaurant.reviewCount)} resenas)
              </Text>
            </View>
            <Text style={styles.separator}>-</Text>
            <Text style={styles.category}>{categoryLabel}</Text>
            <Text style={styles.separator}>-</Text>
            <Text style={styles.price}>{formatPriceRange(restaurant.priceRange)}</Text>
          </View>

          <Text style={styles.distance}>{formatDistance(restaurant.distance)} de distancia</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Descripcion</Text>
          <Text style={styles.description}>{restaurant.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tags</Text>
          <View style={styles.tagsContainer}>
            {restaurant.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informacion</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Direccion</Text>
              <Text style={styles.infoValue} selectable>
                {restaurant.address}
              </Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Telefono</Text>
              <Text style={styles.infoValue} selectable>
                {restaurant.phone}
              </Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Pais</Text>
              <Text style={styles.infoValue}>{restaurant.country}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Moneda</Text>
              <Text style={styles.infoValue}>{restaurant.currency}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Precio aprox.</Text>
              <Text style={styles.infoValue}>
                {formatCurrency(restaurant.priceRange * 25, restaurant.currency, locale)}
              </Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Zona horaria</Text>
              <Text style={styles.infoValue}>{restaurant.timezone}</Text>
            </View>
            {restaurant.deliveryTime && (
              <>
                <View style={styles.infoDivider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Tiempo de entrega</Text>
                  <Text style={styles.infoValue}>{restaurant.deliveryTime} min</Text>
                </View>
              </>
            )}
            {restaurant.minimumOrder && (
              <>
                <View style={styles.infoDivider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Pedido minimo</Text>
                  <Text style={styles.infoValue}>
                    {formatCurrency(restaurant.minimumOrder, restaurant.currency, locale)}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Horario</Text>
          <View style={styles.scheduleCard}>
            {restaurant.schedule.map((day) => (
              <View key={day.day} style={styles.scheduleRow}>
                <Text style={styles.dayName}>{DAY_LABELS[day.day as DayName] ?? day.day}</Text>
                <Text style={[styles.dayHours, !day.isOpen && styles.dayHoursClosed]}>
                  {day.isOpen
                    ? `${formatScheduleTime(day.open, restaurant.timezone, locale)} - ${formatScheduleTime(day.close, restaurant.timezone, locale)}`
                    : 'Cerrado'}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ubicacion</Text>
          <View style={styles.locationCard}>
            <Text style={styles.coordinates} selectable>
              Lat: {restaurant.coordinates.lat.toFixed(4)}, Lng:{' '}
              {restaurant.coordinates.lng.toFixed(4)}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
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
    marginBottom: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backButtonText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: '500',
  },
  heroImage: {
    width: '100%',
    height: 280,
  },
  content: {
    padding: 16,
  },
  headerSection: {
    marginBottom: 24,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  open: {
    backgroundColor: '#E8F5E9',
  },
  closed: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  openText: {
    color: '#4CAF50',
  },
  closedText: {
    color: '#F44336',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    color: '#FF9500',
    fontSize: 16,
    marginRight: 4,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    fontVariant: ['tabular-nums'],
  },
  reviewCount: {
    fontSize: 14,
    color: '#888',
    marginLeft: 4,
  },
  separator: {
    fontSize: 14,
    color: '#ccc',
    marginHorizontal: 8,
  },
  category: {
    fontSize: 14,
    color: '#666',
  },
  price: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  distance: {
    fontSize: 13,
    color: '#888',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  tagText: {
    fontSize: 14,
    color: '#555',
  },
  infoCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderCurve: 'continuous',
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 4,
  },
  infoLabel: {
    fontSize: 14,
    color: '#888',
  },
  infoValue: {
    fontSize: 14,
    color: '#1a1a1a',
    fontWeight: '500',
    maxWidth: '60%',
    textAlign: 'right',
  },
  scheduleCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderCurve: 'continuous',
    padding: 16,
  },
  scheduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  dayName: {
    fontSize: 14,
    color: '#1a1a1a',
    fontWeight: '500',
  },
  dayHours: {
    fontSize: 14,
    color: '#666',
    fontVariant: ['tabular-nums'],
  },
  dayHoursClosed: {
    color: '#F44336',
  },
  locationCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderCurve: 'continuous',
    padding: 16,
  },
  coordinates: {
    fontSize: 14,
    color: '#666',
    fontVariant: ['tabular-nums'],
  },
})
