import React from 'react'
import { View, StyleSheet } from 'react-native'

interface LoadingCardProps {
  variant?: 'compact' | 'extended'
}

export const LoadingCard = ({ variant = 'compact' }: LoadingCardProps) => {
  if (variant === 'extended') {
    return (
      <View style={styles.cardExtended}>
        <View style={styles.imageExtended} />
        <View style={styles.contentExtended}>
          <View style={styles.titleLine} />
          <View style={styles.textLine} />
          <View style={styles.textLineShort} />
          <View style={styles.tagsRow}>
            <View style={styles.tagSkeleton} />
            <View style={styles.tagSkeleton} />
            <View style={styles.tagSkeleton} />
          </View>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.cardCompact}>
      <View style={styles.imageCompact} />
      <View style={styles.contentCompact}>
        <View style={styles.titleLineCompact} />
        <View style={styles.textLineCompact} />
        <View style={styles.textLineShortCompact} />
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
