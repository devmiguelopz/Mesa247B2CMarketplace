import React, { memo } from 'react'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import { Image } from 'expo-image'
import { Link } from 'expo-router'
import { Restaurant, CATEGORY_LABELS } from '../../../types/restaurant.types'
import { ExperimentVariant } from '../../../experiments/types'
import { formatRating, formatDistance, formatPriceRange } from '../../../lib/format'
import { analytics } from '../../../tracking'

interface RestaurantCardProps {
  restaurant: Restaurant
  variant: ExperimentVariant
  showDistance?: boolean
}

const RestaurantCardCompact = memo(
  ({ restaurant, showDistance }: Omit<RestaurantCardProps, 'variant'>) => {
    const handlePress = () => {
      analytics.track('CardTapped', {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        variant: 'A',
      })
    }

    return (
      <Link href={`/restaurant/${restaurant.id}`} asChild>
        <Pressable style={styles.cardCompact} onPress={handlePress}>
          <Image
            source={{ uri: restaurant.imageUrl }}
            style={styles.imageCompact}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.contentCompact}>
            <View style={styles.headerRow}>
              <Text style={styles.name} numberOfLines={1}>
                {restaurant.name}
              </Text>
              <View style={styles.ratingBadge}>
                <Text style={styles.star}>*</Text>
                <Text style={styles.ratingText}>{formatRating(restaurant.rating)}</Text>
              </View>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.category}>
                {CATEGORY_LABELS[restaurant.category] ?? restaurant.category}
              </Text>
              <Text style={styles.dot}>-</Text>
              <Text style={styles.price}>{formatPriceRange(restaurant.priceRange)}</Text>
              {showDistance && (
                <>
                  <Text style={styles.dot}>-</Text>
                  <Text style={styles.distance}>{formatDistance(restaurant.distance)}</Text>
                </>
              )}
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, restaurant.isOpen ? styles.open : styles.closed]} />
              <Text
                style={[styles.statusText, restaurant.isOpen ? styles.openText : styles.closedText]}
              >
                {restaurant.isOpen ? 'Abierto' : 'Cerrado'}
              </Text>
            </View>
          </View>
        </Pressable>
      </Link>
    )
  }
)

const RestaurantCardExtended = memo(
  ({ restaurant, showDistance }: Omit<RestaurantCardProps, 'variant'>) => {
    const handlePress = () => {
      analytics.track('CardTapped', {
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        variant: 'B',
      })
    }

    return (
      <Link href={`/restaurant/${restaurant.id}`} asChild>
        <Pressable style={styles.cardExtended} onPress={handlePress}>
          <Image
            source={{ uri: restaurant.imageUrl }}
            style={styles.imageExtended}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.contentExtended}>
            <View style={styles.headerRowExtended}>
              <Text style={styles.nameExtended} numberOfLines={1}>
                {restaurant.name}
              </Text>
              <View style={styles.statusRowExtended}>
                <View style={[styles.statusDot, restaurant.isOpen ? styles.open : styles.closed]} />
                <Text
                  style={[
                    styles.statusText,
                    restaurant.isOpen ? styles.openText : styles.closedText,
                  ]}
                >
                  {restaurant.isOpen ? 'Abierto' : 'Cerrado'}
                </Text>
              </View>
            </View>
            <Text style={styles.descriptionExtended} numberOfLines={2}>
              {restaurant.description}
            </Text>
            <View style={styles.tagsRow}>
              {restaurant.tags.slice(0, 3).map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
            <View style={styles.footerRow}>
              <View style={styles.ratingBadgeExtended}>
                <Text style={styles.star}>*</Text>
                <Text style={styles.ratingTextExtended}>{formatRating(restaurant.rating)}</Text>
                <Text style={styles.reviewCount}>({restaurant.reviewCount})</Text>
              </View>
              <Text style={styles.priceExtended}>{formatPriceRange(restaurant.priceRange)}</Text>
              {showDistance && (
                <Text style={styles.distanceExtended}>{formatDistance(restaurant.distance)}</Text>
              )}
            </View>
          </View>
        </Pressable>
      </Link>
    )
  }
)

export const RestaurantCard = memo(
  ({ restaurant, variant, showDistance = true }: RestaurantCardProps) => {
    if (variant === 'B') {
      return <RestaurantCardExtended restaurant={restaurant} showDistance={showDistance} />
    }
    return <RestaurantCardCompact restaurant={restaurant} showDistance={showDistance} />
  }
)

RestaurantCardCompact.displayName = 'RestaurantCardCompact'
RestaurantCardExtended.displayName = 'RestaurantCardExtended'
RestaurantCard.displayName = 'RestaurantCard'

const styles = StyleSheet.create({
  cardCompact: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderCurve: 'continuous',
    marginHorizontal: 16,
    marginVertical: 6,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
    overflow: 'hidden',
  },
  imageCompact: {
    width: 100,
    height: 100,
  },
  contentCompact: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderCurve: 'continuous',
  },
  star: {
    color: '#FF9500',
    fontSize: 12,
    marginRight: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B8860B',
    fontVariant: ['tabular-nums'],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  category: {
    fontSize: 13,
    color: '#666',
  },
  dot: {
    fontSize: 13,
    color: '#ccc',
    marginHorizontal: 6,
  },
  price: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  distance: {
    fontSize: 13,
    color: '#888',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  open: {
    backgroundColor: '#4CAF50',
  },
  closed: {
    backgroundColor: '#F44336',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  openText: {
    color: '#4CAF50',
  },
  closedText: {
    color: '#F44336',
  },
  cardExtended: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderCurve: 'continuous',
    marginHorizontal: 16,
    marginVertical: 8,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  imageExtended: {
    width: '100%',
    height: 180,
  },
  contentExtended: {
    padding: 16,
  },
  headerRowExtended: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameExtended: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    marginRight: 12,
  },
  statusRowExtended: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  descriptionExtended: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  tag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  tagText: {
    fontSize: 12,
    color: '#555',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 12,
  },
  ratingBadgeExtended: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingTextExtended: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    fontVariant: ['tabular-nums'],
    marginRight: 4,
  },
  reviewCount: {
    fontSize: 12,
    color: '#888',
  },
  priceExtended: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  distanceExtended: {
    fontSize: 13,
    color: '#888',
    marginLeft: 'auto',
  },
})
