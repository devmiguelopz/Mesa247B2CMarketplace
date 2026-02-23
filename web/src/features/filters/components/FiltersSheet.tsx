import { useEffect } from 'react'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { isFiltersSheetOpenAtom, activeFiltersAtom } from '@/lib/atoms'
import { useTrackEvent, useTags } from '@/hooks'
import { CATEGORY_LABELS, CATEGORY_EMOJIS, PRICE_RANGE_LABELS } from '@/types/restaurant.types'
import type { RestaurantCategory, RestaurantFilters } from '@/types/restaurant.types'

const CATEGORIES: RestaurantCategory[] = [
  'peruvian',
  'japanese',
  'italian',
  'chinese',
  'fast-food',
  'seafood',
  'vegetarian',
  'steakhouse',
  'cafe',
  'bakery',
  'pizza',
  'mexican',
]

const FALLBACK_TAGS = [
  'ceviche',
  'sushi',
  'pizza',
  'delivery',
  'dine-in',
  'fine dining',
  'casual',
  'vegano',
  'romantico',
  'desayuno',
]

interface FiltersFormValues {
  category: RestaurantCategory[]
  priceRange: number[]
  minRating: number
  tags: string[]
  isOpen: boolean
}

function FilterIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
      />
    </svg>
  )
}

function countActiveFilters(filters: RestaurantFilters): number {
  let count = 0
  if (filters.category?.length) count += filters.category.length
  if (filters.priceRange?.length) count += filters.priceRange.length
  if (filters.minRating !== undefined && filters.minRating > 0) count += 1
  if (filters.tags?.length) count += filters.tags.length
  if (filters.isOpen) count += 1
  return count
}

export function FiltersSheet() {
  const [isOpen, setIsOpen] = useAtom(isFiltersSheetOpenAtom)
  const [activeFilters, setActiveFilters] = useAtom(activeFiltersAtom)
  const activeCount = countActiveFilters(activeFilters)
  const trackEvent = useTrackEvent()
  const { data: apiTags } = useTags()
  const tags = apiTags ?? FALLBACK_TAGS

  const { setValue, handleSubmit, reset, control } = useForm<FiltersFormValues>({
    defaultValues: {
      category: activeFilters.category ?? [],
      priceRange: activeFilters.priceRange ?? [],
      minRating: activeFilters.minRating ?? 0,
      tags: activeFilters.tags ?? [],
      isOpen: activeFilters.isOpen ?? false,
    },
  })

  const watchedCategory = useWatch({ control, name: 'category' })
  const watchedPriceRange = useWatch({ control, name: 'priceRange' })
  const watchedTags = useWatch({ control, name: 'tags' })

  useEffect(() => {
    if (isOpen) {
      reset({
        category: activeFilters.category ?? [],
        priceRange: activeFilters.priceRange ?? [],
        minRating: activeFilters.minRating ?? 0,
        tags: activeFilters.tags ?? [],
        isOpen: activeFilters.isOpen ?? false,
      })
    }
  }, [isOpen, activeFilters, reset])

  const handleCategoryToggle = (category: RestaurantCategory) => {
    const updated = watchedCategory.includes(category)
      ? watchedCategory.filter((c) => c !== category)
      : [...watchedCategory, category]
    setValue('category', updated)
  }

  const handlePriceToggle = (price: number) => {
    const updated = watchedPriceRange.includes(price)
      ? watchedPriceRange.filter((p) => p !== price)
      : [...watchedPriceRange, price]
    setValue('priceRange', updated)
  }

  const handleTagToggle = (tag: string) => {
    const updated = watchedTags.includes(tag)
      ? watchedTags.filter((t) => t !== tag)
      : [...watchedTags, tag]
    setValue('tags', updated)
  }

  const handleClear = () => {
    reset({ category: [], priceRange: [], minRating: 0, tags: [], isOpen: false })
  }

  const onSubmit = (data: FiltersFormValues) => {
    const committed: RestaurantFilters = {
      category: data.category.length ? data.category : undefined,
      priceRange: data.priceRange.length ? data.priceRange : undefined,
      minRating: data.minRating > 0 ? data.minRating : undefined,
      tags: data.tags.length ? data.tags : undefined,
      isOpen: data.isOpen || undefined,
    }

    setActiveFilters(committed)

    const filterCount = countActiveFilters(committed)
    if (filterCount > 0) {
      toast.success(
        `${filterCount} filtro${filterCount > 1 ? 's' : ''} aplicado${filterCount > 1 ? 's' : ''}`
      )
    }

    data.category.forEach((value) =>
      trackEvent('FilterApplied', { filterType: 'category', filterValue: value })
    )
    data.priceRange.forEach((value) =>
      trackEvent('FilterApplied', { filterType: 'priceRange', filterValue: value })
    )
    if (data.minRating > 0) {
      trackEvent('FilterApplied', { filterType: 'minRating', filterValue: data.minRating })
    }
    data.tags.forEach((value) =>
      trackEvent('FilterApplied', { filterType: 'tag', filterValue: value })
    )
    if (data.isOpen) {
      trackEvent('FilterApplied', { filterType: 'isOpen', filterValue: true })
    }

    setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="relative gap-2">
          <FilterIcon className="h-4 w-4" />
          Filtros
          {activeCount > 0 && (
            <Badge
              variant="default"
              className="absolute -right-2 -top-2 h-5 w-5 rounded-full p-0 text-xs"
            >
              {activeCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent aria-describedby={undefined} className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Filtros</SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mt-6 space-y-6">
            <div>
              <h4 className="mb-3 font-medium">Categorias</h4>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((category) => (
                  <label
                    key={category}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition-colors hover:bg-accent"
                  >
                    <Checkbox
                      checked={watchedCategory.includes(category)}
                      onCheckedChange={() => handleCategoryToggle(category)}
                    />
                    <span className="text-sm">
                      {CATEGORY_EMOJIS[category]} {CATEGORY_LABELS[category]}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="mb-3 font-medium">Rango de precios</h4>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((price) => (
                  <label
                    key={price}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 transition-colors hover:bg-accent"
                  >
                    <Checkbox
                      checked={watchedPriceRange.includes(price)}
                      onCheckedChange={() => handlePriceToggle(price)}
                    />
                    <span className="text-sm">{PRICE_RANGE_LABELS[price]}</span>
                  </label>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <Controller
                name="minRating"
                control={control}
                render={({ field }) => (
                  <>
                    <h4 className="mb-3 font-medium">Rating minimo: {field.value.toFixed(1)}</h4>
                    <Slider
                      value={[field.value]}
                      onValueChange={(val) => field.onChange(val[0])}
                      min={0}
                      max={5}
                      step={0.5}
                      className="py-4"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>0</span>
                      <span>5</span>
                    </div>
                  </>
                )}
              />
            </div>

            <Separator />

            <div>
              <h4 className="mb-3 font-medium">Tags populares</h4>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant={watchedTags.includes(tag) ? 'default' : 'outline'}
                    className="cursor-pointer transition-colors"
                    onClick={() => handleTagToggle(tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <Controller
              name="isOpen"
              control={control}
              render={({ field }) => (
                <label className="flex cursor-pointer items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent">
                  <span className="font-medium">Abierto ahora</span>
                  <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                </label>
              )}
            />
          </div>

          <SheetFooter className="mt-6 flex gap-3">
            <Button type="button" variant="outline" onClick={handleClear} className="flex-1">
              Limpiar todo
            </Button>
            <Button type="submit" className="flex-1">
              Aplicar filtros
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

export function ActiveFiltersDisplay() {
  const filters = useAtomValue(activeFiltersAtom)
  const setFilters = useSetAtom(activeFiltersAtom)

  const removeCategory = (category: RestaurantCategory) => {
    const updated = filters.category?.filter((c) => c !== category) || []
    setFilters({ ...filters, category: updated.length ? updated : undefined })
  }

  const removePrice = (price: number) => {
    const updated = filters.priceRange?.filter((p) => p !== price) || []
    setFilters({ ...filters, priceRange: updated.length ? updated : undefined })
  }

  const removeTag = (tag: string) => {
    const updated = filters.tags?.filter((t) => t !== tag) || []
    setFilters({ ...filters, tags: updated.length ? updated : undefined })
  }

  const removeRating = () => {
    setFilters({ ...filters, minRating: undefined })
  }

  const removeIsOpen = () => {
    setFilters({ ...filters, isOpen: undefined })
  }

  const hasActiveFilters = countActiveFilters(filters) > 0

  if (!hasActiveFilters) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">Filtros activos:</span>
      {filters.category?.map((category) => (
        <Badge
          key={category}
          variant="secondary"
          className="cursor-pointer gap-1"
          onClick={() => removeCategory(category)}
        >
          {CATEGORY_EMOJIS[category]} {CATEGORY_LABELS[category]}
          <span className="ml-1 text-xs">x</span>
        </Badge>
      ))}
      {filters.priceRange?.map((price) => (
        <Badge
          key={price}
          variant="secondary"
          className="cursor-pointer gap-1"
          onClick={() => removePrice(price)}
        >
          {PRICE_RANGE_LABELS[price]}
          <span className="ml-1 text-xs">x</span>
        </Badge>
      ))}
      {filters.tags?.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          className="cursor-pointer gap-1"
          onClick={() => removeTag(tag)}
        >
          {tag}
          <span className="ml-1 text-xs">x</span>
        </Badge>
      ))}
      {filters.minRating !== undefined && filters.minRating > 0 && (
        <Badge variant="secondary" className="cursor-pointer gap-1" onClick={removeRating}>
          Rating {'>='} {filters.minRating}
          <span className="ml-1 text-xs">x</span>
        </Badge>
      )}
      {filters.isOpen && (
        <Badge variant="secondary" className="cursor-pointer gap-1" onClick={removeIsOpen}>
          Abierto ahora
          <span className="ml-1 text-xs">x</span>
        </Badge>
      )}
    </div>
  )
}
