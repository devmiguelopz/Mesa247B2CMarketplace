import { memo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { track } from '@/tracking'
import { usePrefetchRestaurant } from '@/hooks'
import { useExperiment } from '@/experiments'
import type { Restaurant, RestaurantCategory } from '@/types/restaurant.types'
import { CATEGORY_LABELS, CATEGORY_EMOJIS } from '@/types/restaurant.types'

interface RestaurantCardProps {
  restaurant: Restaurant
  index?: number
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  )
}

function PriceIndicator({ priceRange }: { priceRange: number }) {
  return (
    <span className="text-sm font-medium text-muted-foreground">
      {'S/'.repeat(priceRange)}
      <span className="text-muted-foreground/30">{'S/'.repeat(4 - priceRange)}</span>
    </span>
  )
}

function CompactCard({ restaurant, index = 0 }: RestaurantCardProps) {
  const prefetch = usePrefetchRestaurant()

  const handleClick = () => {
    track('RestaurantCardClicked', {
      id: restaurant.id,
      name: restaurant.name,
      category: restaurant.category,
      variant: 'A',
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link
        to={`/restaurant/${restaurant.slug}`}
        onMouseEnter={() => prefetch(restaurant.slug)}
        onClick={handleClick}
      >
        <Card className="group overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-[var(--shadow-card-hover)]">
          <div className="relative aspect-[16/10] overflow-hidden">
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute right-3 top-3">
              <Badge
                variant={restaurant.isOpen ? 'default' : 'secondary'}
                className={cn(
                  'text-xs font-medium',
                  restaurant.isOpen
                    ? 'bg-green-500/90 text-white hover:bg-green-500'
                    : 'bg-gray-500/90 text-white'
                )}
              >
                {restaurant.isOpen ? 'Abierto' : 'Cerrado'}
              </Badge>
            </div>
          </div>
          <CardContent className="p-4">
            <div className="mb-2 flex items-start justify-between gap-2">
              <h3 className="line-clamp-1 text-lg font-semibold text-foreground group-hover:text-primary">
                {restaurant.name}
              </h3>
              <Badge variant="outline" className="shrink-0 text-xs">
                {CATEGORY_EMOJIS[restaurant.category as RestaurantCategory]}{' '}
                {CATEGORY_LABELS[restaurant.category as RestaurantCategory]}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <StarIcon className="h-4 w-4 text-amber-500" />
                  <span className="text-sm font-medium">{restaurant.rating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-muted-foreground">{restaurant.distance} km</span>
              </div>
              <PriceIndicator priceRange={restaurant.priceRange} />
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}

function ExtendedCard({ restaurant, index = 0 }: RestaurantCardProps) {
  const prefetch = usePrefetchRestaurant()

  const handleClick = () => {
    track('RestaurantCardClicked', {
      id: restaurant.id,
      name: restaurant.name,
      category: restaurant.category,
      variant: 'B',
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link
        to={`/restaurant/${restaurant.slug}`}
        onMouseEnter={() => prefetch(restaurant.slug)}
        onClick={handleClick}
      >
        <Card className="group overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-[var(--shadow-card-hover)]">
          <div className="relative aspect-[16/9] overflow-hidden">
            <img
              src={restaurant.coverImageUrl}
              alt={restaurant.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-xl font-bold text-white">{restaurant.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-white/80">{restaurant.description}</p>
            </div>
            <div className="absolute right-3 top-3">
              <Badge
                variant={restaurant.isOpen ? 'default' : 'secondary'}
                className={cn(
                  'text-xs font-medium',
                  restaurant.isOpen
                    ? 'bg-green-500/90 text-white hover:bg-green-500'
                    : 'bg-gray-500/90 text-white'
                )}
              >
                {restaurant.isOpen ? 'Abierto ahora' : 'Cerrado'}
              </Badge>
            </div>
            {restaurant.featured && (
              <div className="absolute left-3 top-3">
                <Badge className="bg-amber-500 text-white hover:bg-amber-600">Destacado</Badge>
              </div>
            )}
          </div>
          <CardContent className="p-4">
            <div className="mb-3 flex items-center gap-4">
              <div className="flex items-center gap-1">
                <StarIcon className="h-5 w-5 text-amber-500" />
                <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">({restaurant.reviewCount})</span>
              </div>
              <span className="text-sm text-muted-foreground">{restaurant.distance} km</span>
              <PriceIndicator priceRange={restaurant.priceRange} />
              {restaurant.deliveryTime && (
                <span className="text-sm text-muted-foreground">{restaurant.deliveryTime} min</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {restaurant.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {restaurant.tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{restaurant.tags.length - 3}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}

export const RestaurantCard = memo(function RestaurantCard({
  restaurant,
  index = 0,
}: RestaurantCardProps) {
  const variant = useExperiment('restaurant_card_layout')

  if (variant === 'B') {
    return <ExtendedCard restaurant={restaurant} index={index} />
  }

  return <CompactCard restaurant={restaurant} index={index} />
})
