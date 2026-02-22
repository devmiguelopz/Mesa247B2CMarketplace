import React, { useEffect } from 'react'
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native'
import { useForm, Controller } from 'react-hook-form'
import { RestaurantFilters } from '../types/restaurant.types'
import { getCategories, getAllTags } from '../api/fake-api'

interface FilterSheetProps {
  visible: boolean
  onClose: () => void
  filters: RestaurantFilters
  onApply: (filters: RestaurantFilters) => void
  onClear: () => void
}

const PRICE_RANGES = [1, 2, 3, 4]
const RATING_OPTIONS = [3, 3.5, 4, 4.5]
const CATEGORIES = getCategories()
const ALL_TAGS = getAllTags().slice(0, 12)

export const FilterSheet = ({
  visible,
  onClose,
  filters,
  onApply,
  onClear,
}: FilterSheetProps) => {
  const { control, handleSubmit, reset } = useForm<RestaurantFilters>({
    defaultValues: filters,
  })

  useEffect(() => {
    if (visible) {
      reset(filters)
    }
  }, [visible, filters, reset])

  const handleApply = handleSubmit((values) => {
    onApply(values)
    onClose()
  })

  const handleClear = () => {
    reset({})
    onClear()
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>Cancelar</Text>
          </Pressable>
          <Text style={styles.title}>Filtros</Text>
          <Pressable onPress={handleClear} style={styles.clearButton}>
            <Text style={styles.clearText}>Limpiar</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Categoria</Text>
            <Controller
              control={control}
              name="category"
              render={({ field: { value, onChange } }) => (
                <View style={styles.optionsRow}>
                  {CATEGORIES.map((category) => (
                    <Pressable
                      key={category}
                      style={[
                        styles.optionChip,
                        value === category && styles.optionChipActive,
                      ]}
                      onPress={() => onChange(value === category ? undefined : category)}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          value === category && styles.optionChipTextActive,
                        ]}
                      >
                        {category}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <Controller
              control={control}
              name="tags"
              render={({ field: { value, onChange } }) => (
                <View style={styles.optionsRow}>
                  {ALL_TAGS.map((tag) => {
                    const isActive = value?.includes(tag) ?? false
                    return (
                      <Pressable
                        key={tag}
                        style={[styles.optionChip, isActive && styles.optionChipActive]}
                        onPress={() => {
                          const current = value ?? []
                          const next = isActive
                            ? current.filter((t) => t !== tag)
                            : [...current, tag]
                          onChange(next.length > 0 ? next : undefined)
                        }}
                      >
                        <Text
                          style={[
                            styles.optionChipText,
                            isActive && styles.optionChipTextActive,
                          ]}
                        >
                          {tag}
                        </Text>
                      </Pressable>
                    )
                  })}
                </View>
              )}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rango de precio</Text>
            <Controller
              control={control}
              name="priceRange"
              render={({ field: { value, onChange } }) => (
                <View style={styles.optionsRowCompact}>
                  {PRICE_RANGES.map((price) => (
                    <Pressable
                      key={price}
                      style={[
                        styles.priceChip,
                        value === price && styles.optionChipActive,
                      ]}
                      onPress={() => onChange(value === price ? undefined : price)}
                    >
                      <Text
                        style={[
                          styles.priceChipText,
                          value === price && styles.optionChipTextActive,
                        ]}
                      >
                        {'$'.repeat(price)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rating minimo</Text>
            <Controller
              control={control}
              name="minRating"
              render={({ field: { value, onChange } }) => (
                <View style={styles.optionsRowCompact}>
                  {RATING_OPTIONS.map((rating) => (
                    <Pressable
                      key={rating}
                      style={[
                        styles.ratingChip,
                        value === rating && styles.optionChipActive,
                      ]}
                      onPress={() => onChange(value === rating ? undefined : rating)}
                    >
                      <Text
                        style={[
                          styles.ratingChipText,
                          value === rating && styles.optionChipTextActive,
                        ]}
                      >
                        {rating}+
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            />
          </View>

          <View style={styles.section}>
            <Controller
              control={control}
              name="isOpenNow"
              render={({ field: { value, onChange } }) => (
                <Pressable
                  style={[styles.toggleRow, value && styles.toggleRowActive]}
                  onPress={() => onChange(!value)}
                >
                  <Text style={styles.toggleText}>Solo abiertos ahora</Text>
                  <View style={[styles.toggleIndicator, value && styles.toggleIndicatorActive]}>
                    <View style={[styles.toggleDot, value && styles.toggleDotActive]} />
                  </View>
                </Pressable>
              )}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyButtonText}>Aplicar filtros</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  clearButton: {
    padding: 4,
  },
  clearText: {
    fontSize: 16,
    color: '#FF6B35',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionsRowCompact: {
    flexDirection: 'row',
    gap: 12,
  },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    borderCurve: 'continuous',
  },
  optionChipActive: {
    backgroundColor: '#FF6B35',
  },
  optionChipText: {
    fontSize: 14,
    color: '#666',
  },
  optionChipTextActive: {
    color: '#fff',
    fontWeight: '500',
  },
  priceChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    borderCurve: 'continuous',
    minWidth: 60,
    alignItems: 'center',
  },
  priceChipText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  ratingChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    borderCurve: 'continuous',
    minWidth: 50,
    alignItems: 'center',
  },
  ratingChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  toggleRowActive: {
    backgroundColor: '#FFF3E0',
  },
  toggleText: {
    fontSize: 16,
    color: '#1a1a1a',
  },
  toggleIndicator: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleIndicatorActive: {
    backgroundColor: '#FF6B35',
  },
  toggleDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  toggleDotActive: {
    alignSelf: 'flex-end',
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  applyButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 16,
    borderRadius: 12,
    borderCurve: 'continuous',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
})
