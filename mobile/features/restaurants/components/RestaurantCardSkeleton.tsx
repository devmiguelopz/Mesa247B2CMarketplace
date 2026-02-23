import React, { useEffect, useRef } from 'react'
import { View, Animated, StyleSheet } from 'react-native'

interface RestaurantCardSkeletonProps {
  variant?: 'compact' | 'extended'
}

const useShimmer = () => {
  const opacity = useRef(new Animated.Value(0.4)).current

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    )
    animation.start()
    return () => animation.stop()
  }, [opacity])

  return opacity
}

const ShimmerBlock = ({
  style,
  opacity,
}: {
  style: Animated.WithAnimatedObject<object>
  opacity: Animated.Value
}) => <Animated.View style={[style, { opacity }]} />

export const RestaurantCardSkeleton = ({ variant = 'compact' }: RestaurantCardSkeletonProps) => {
  const opacity = useShimmer()

  if (variant === 'extended') {
    return (
      <View style={styles.cardExtended}>
        <ShimmerBlock style={styles.imageExtended} opacity={opacity} />
        <View style={styles.contentExtended}>
          <ShimmerBlock style={styles.titleLine} opacity={opacity} />
          <ShimmerBlock style={styles.textLine} opacity={opacity} />
          <ShimmerBlock style={styles.textLineShort} opacity={opacity} />
          <View style={styles.tagsRow}>
            <ShimmerBlock style={styles.tagSkeleton} opacity={opacity} />
            <ShimmerBlock style={styles.tagSkeleton} opacity={opacity} />
            <ShimmerBlock style={styles.tagSkeleton} opacity={opacity} />
          </View>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.cardCompact}>
      <ShimmerBlock style={styles.imageCompact} opacity={opacity} />
      <View style={styles.contentCompact}>
        <ShimmerBlock style={styles.titleLineCompact} opacity={opacity} />
        <ShimmerBlock style={styles.textLineCompact} opacity={opacity} />
        <ShimmerBlock style={styles.textLineShortCompact} opacity={opacity} />
      </View>
    </View>
  )
}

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
    backgroundColor: '#e5e5e5',
  },
  contentCompact: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  titleLineCompact: {
    width: '70%',
    height: 16,
    backgroundColor: '#e5e5e5',
    borderRadius: 4,
  },
  textLineCompact: {
    width: '50%',
    height: 12,
    backgroundColor: '#e5e5e5',
    borderRadius: 4,
    marginTop: 8,
  },
  textLineShortCompact: {
    width: '30%',
    height: 12,
    backgroundColor: '#e5e5e5',
    borderRadius: 4,
    marginTop: 8,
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
    backgroundColor: '#e5e5e5',
  },
  contentExtended: {
    padding: 16,
  },
  titleLine: {
    width: '60%',
    height: 18,
    backgroundColor: '#e5e5e5',
    borderRadius: 4,
  },
  textLine: {
    width: '90%',
    height: 14,
    backgroundColor: '#e5e5e5',
    borderRadius: 4,
    marginTop: 12,
  },
  textLineShort: {
    width: '70%',
    height: 14,
    backgroundColor: '#e5e5e5',
    borderRadius: 4,
    marginTop: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  tagSkeleton: {
    width: 60,
    height: 24,
    backgroundColor: '#e5e5e5',
    borderRadius: 12,
  },
})
