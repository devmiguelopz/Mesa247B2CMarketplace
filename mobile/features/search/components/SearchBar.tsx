import React, { useState, useCallback } from 'react'
import { View, TextInput, Pressable, StyleSheet } from 'react-native'
import { useDebounce } from '../../../hooks/useDebounce'
import { useEffect } from 'react'

interface SearchBarProps {
  value: string
  onChangeText: (text: string) => void
  placeholder?: string
  debounceDelay?: number
}

export const SearchBar = ({
  value,
  onChangeText,
  placeholder = 'Buscar restaurantes...',
  debounceDelay = 300,
}: SearchBarProps) => {
  const [localValue, setLocalValue] = useState(value)
  const debouncedValue = useDebounce(localValue, debounceDelay)

  useEffect(() => {
    if (debouncedValue !== value) {
      onChangeText(debouncedValue)
    }
  }, [debouncedValue, onChangeText, value])

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const handleClear = useCallback(() => {
    setLocalValue('')
    onChangeText('')
  }, [onChangeText])

  return (
    <View style={styles.container}>
      <View style={styles.searchIcon}>
        <View style={styles.magnifier} />
      </View>
      <TextInput
        style={styles.input}
        value={localValue}
        onChangeText={setLocalValue}
        placeholder={placeholder}
        placeholderTextColor="#999"
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {localValue.length > 0 && (
        <Pressable style={styles.clearButton} onPress={handleClear}>
          <View style={styles.clearIcon}>
            <View style={[styles.clearBar, { transform: [{ rotate: '45deg' }] }]} />
            <View
              style={[styles.clearBar, { position: 'absolute', transform: [{ rotate: '-45deg' }] }]}
            />
          </View>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    borderCurve: 'continuous',
    marginHorizontal: 16,
    marginVertical: 8,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  magnifier: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#888',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1a1a1a',
    paddingVertical: 0,
  },
  clearButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearBar: {
    width: 10,
    height: 2,
    backgroundColor: '#fff',
    borderRadius: 1,
  },
})
