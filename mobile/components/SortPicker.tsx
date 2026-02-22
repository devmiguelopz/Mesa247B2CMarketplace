import React from 'react'
import { View, Text, Pressable, StyleSheet, Modal, ScrollView } from 'react-native'
import { SortCriteria } from '../types/restaurant.types'

interface SortPickerProps {
  visible: boolean
  onClose: () => void
  currentSort: SortCriteria
  onSelect: (sort: SortCriteria) => void
}

interface SortOption {
  value: SortCriteria
  label: string
  description: string
}

const SORT_OPTIONS: SortOption[] = [
  { value: 'rating_desc', label: 'Mejor calificados', description: 'De mayor a menor rating' },
  { value: 'distance_asc', label: 'Mas cercanos', description: 'Por distancia' },
  { value: 'price_asc', label: 'Precio menor', description: 'De mas barato a mas caro' },
  { value: 'name_asc', label: 'Nombre A-Z', description: 'Orden alfabetico' },
]

export const SortPicker = ({ visible, onClose, currentSort, onSelect }: SortPickerProps) => {
  const handleSelect = (sort: SortCriteria) => {
    onSelect(sort)
    onClose()
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Ordenar por</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>Cerrar</Text>
          </Pressable>
        </View>
        <ScrollView style={styles.content}>
          {SORT_OPTIONS.map((option) => (
            <Pressable
              key={option.value}
              style={[styles.option, currentSort === option.value && styles.optionActive]}
              onPress={() => handleSelect(option.value)}
            >
              <View style={styles.optionContent}>
                <Text
                  style={[
                    styles.optionLabel,
                    currentSort === option.value && styles.optionLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
              {currentSort === option.value && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>v</Text>
                </View>
              )}
            </Pressable>
          ))}
        </ScrollView>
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
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 16,
    color: '#FF6B35',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderCurve: 'continuous',
    marginBottom: 8,
  },
  optionActive: {
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  optionLabelActive: {
    color: '#FF6B35',
  },
  optionDescription: {
    fontSize: 13,
    color: '#888',
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
})
