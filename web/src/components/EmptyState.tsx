import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { useSetAtom } from 'jotai'
import { activeFiltersAtom, searchQueryAtom } from '@/lib/atoms'

interface EmptyStateProps {
  title?: string
  description?: string
  showClearFilters?: boolean
}

export function EmptyState({
  title = 'No se encontraron restaurantes',
  description = 'Intenta con otros filtros o busqueda diferente',
  showClearFilters = true,
}: EmptyStateProps) {
  const setFilters = useSetAtom(activeFiltersAtom)
  const setSearch = useSetAtom(searchQueryAtom)

  const handleClearAll = () => {
    setFilters({})
    setSearch('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-muted">
        <span className="text-5xl">🍽️</span>
      </div>
      <h3 className="mb-2 text-xl font-semibold text-foreground">{title}</h3>
      <p className="mb-6 max-w-md text-muted-foreground">{description}</p>
      {showClearFilters && (
        <Button variant="outline" onClick={handleClearAll}>
          Limpiar filtros
        </Button>
      )}
    </motion.div>
  )
}
