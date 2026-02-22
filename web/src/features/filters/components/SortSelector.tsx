import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { track } from '@/tracking'
import { SORT_OPTIONS } from '@/types/restaurant.types'
import type { SortCriteria } from '@/types/restaurant.types'

interface SortSelectorProps {
  value: SortCriteria
  onChange: (value: SortCriteria) => void
}

export function SortSelector({ value, onChange }: SortSelectorProps) {
  const handleChange = (newValue: string) => {
    const sortValue = newValue as SortCriteria
    onChange(sortValue)
    track('SortChanged', { sort: sortValue })
  }

  return (
    <Select value={value} onValueChange={handleChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Ordenar por" />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
