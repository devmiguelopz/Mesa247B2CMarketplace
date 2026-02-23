import { useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useRestaurantDetail, useRestaurants, useTrackEvent, useTrackScreenView } from '@/hooks'
import { ErrorState, RestaurantCard, ThemeToggle } from '@/components'
import { CATEGORY_LABELS, CATEGORY_EMOJIS, PRICE_RANGE_LABELS } from '@/types/restaurant.types'
import type { RestaurantCategory, DaySchedule } from '@/types/restaurant.types'

const DAY_LABELS: Record<DaySchedule['day'], string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miercoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sabado',
  sunday: 'Domingo',
}

const DAYS_ORDER: DaySchedule['day'][] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]

function getCurrentDay(): DaySchedule['day'] {
  const days: DaySchedule['day'][] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ]
  return days[new Date().getDay()]
}

function getTimezoneOffset(timezone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en', {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
    }).formatToParts(new Date())
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? ''
  } catch {
    return ''
  }
}

const COUNTRY_LOCALE_MAP: Record<string, string> = {
  PE: 'es-PE',
  CO: 'es-CO',
  MX: 'es-MX',
  AR: 'es-AR',
  CL: 'es-CL',
  US: 'en-US',
}

function formatCurrency(amount: number, currency: string, country: string): string {
  const locale = COUNTRY_LOCALE_MAP[country] ?? 'es-PE'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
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

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <Skeleton className="h-[400px] w-full" />
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mb-4 h-10 w-3/4" />
        <div className="flex gap-4">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-20" />
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Skeleton className="h-48 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </div>
  )
}

export function RestaurantDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { data: restaurant, isLoading, isError, refetch } = useRestaurantDetail(slug || '')
  const trackEvent = useTrackEvent()
  useTrackScreenView('RestaurantDetail')

  const { data: similarData } = useRestaurants({
    filters: restaurant ? { category: [restaurant.category] } : undefined,
    pageSize: 4,
  })

  const similarRestaurants =
    similarData?.pages[0]?.data.filter((r) => r.slug !== slug).slice(0, 3) ?? []
  const currentDay = getCurrentDay()

  useEffect(() => {
    if (restaurant) {
      trackEvent('RestaurantViewed', {
        id: restaurant.id,
        name: restaurant.name,
        category: restaurant.category,
      })
    }
  }, [restaurant, trackEvent])

  if (isLoading) {
    return <DetailSkeleton />
  }

  if (isError || !restaurant) {
    return (
      <div className="container mx-auto px-4 py-16">
        <ErrorState
          title="Restaurante no encontrado"
          description="No pudimos encontrar el restaurante que buscas."
          onRetry={refetch}
        />
        <div className="mt-8 text-center">
          <Link to="/">
            <Button variant="outline">Volver al inicio</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-[400px] overflow-hidden">
        <img
          src={restaurant.coverImageUrl}
          alt={restaurant.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute right-4 top-4 z-10">
          <ThemeToggle />
        </div>
        <div className="absolute left-4 top-4">
          <Button variant="secondary" size="sm" onClick={() => navigate(-1)} className="gap-2">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver
          </Button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <nav className="mb-4 text-sm text-white/70">
            <Link to="/" className="hover:text-white">
              Inicio
            </Link>
            <span className="mx-2">/</span>
            <span className="text-white">{restaurant.name}</span>
          </nav>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-white md:text-5xl"
          >
            {restaurant.name}
          </motion.h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 flex flex-wrap items-center gap-4"
        >
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-amber-100 px-3 py-1.5 dark:bg-amber-500/20">
              <StarIcon className="h-5 w-5 text-amber-500" />
              <span className="font-bold text-amber-700 dark:text-amber-400">
                {restaurant.rating.toFixed(1)}
              </span>
            </div>
            <span className="text-muted-foreground">({restaurant.reviewCount} resenas)</span>
          </div>
          <Badge variant="outline" className="text-sm">
            {CATEGORY_EMOJIS[restaurant.category as RestaurantCategory]}{' '}
            {CATEGORY_LABELS[restaurant.category as RestaurantCategory]}
          </Badge>
          <span className="text-muted-foreground">{restaurant.distance} km</span>
          <span className="font-medium">{PRICE_RANGE_LABELS[restaurant.priceRange]}</span>
          <Badge
            variant={restaurant.isOpen ? 'default' : 'secondary'}
            className={restaurant.isOpen ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            {restaurant.isOpen ? 'Abierto ahora' : 'Cerrado'}
          </Badge>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Descripcion</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{restaurant.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {restaurant.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informacion de contacto</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 h-5 w-5 text-muted-foreground"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <div>
                    <p className="font-medium">Direccion</p>
                    <p className="text-muted-foreground">{restaurant.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 h-5 w-5 text-muted-foreground"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <div>
                    <p className="font-medium">Telefono</p>
                    <p className="text-muted-foreground">{restaurant.phone}</p>
                  </div>
                </div>
                {restaurant.minimumOrder && (
                  <div className="flex items-start gap-3">
                    <svg
                      className="mt-0.5 h-5 w-5 text-muted-foreground"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                    <div>
                      <p className="font-medium">Pedido minimo</p>
                      <p className="text-muted-foreground">
                        Desde{' '}
                        {formatCurrency(
                          restaurant.minimumOrder,
                          restaurant.currency,
                          restaurant.country
                        )}
                      </p>
                    </div>
                  </div>
                )}
                {restaurant.deliveryTime && (
                  <div className="flex items-start gap-3">
                    <svg
                      className="mt-0.5 h-5 w-5 text-muted-foreground"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <div>
                      <p className="font-medium">Tiempo de entrega</p>
                      <p className="text-muted-foreground">
                        {restaurant.deliveryTime} minutos aprox.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Horarios
                  <span className="text-xs font-normal text-muted-foreground">
                    Hora de {(restaurant.timezone.split('/')[1] ?? 'Lima').replace(/_/g, ' ')} (
                    {getTimezoneOffset(restaurant.timezone)})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {DAYS_ORDER.map((day) => {
                    const schedule = restaurant.schedule.find((s) => s.day === day)
                    const isToday = day === currentDay
                    return (
                      <div
                        key={day}
                        className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                          isToday ? 'bg-primary/10 font-medium' : ''
                        }`}
                      >
                        <span className={isToday ? 'text-primary' : ''}>
                          {DAY_LABELS[day]}
                          {isToday && ' (Hoy)'}
                        </span>
                        {schedule?.isOpen ? (
                          <span className="text-muted-foreground">
                            {schedule.open} - {schedule.close}
                          </span>
                        ) : (
                          <span className="text-muted-foreground/60">Cerrado</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {similarRestaurants.length > 0 && (
          <>
            <Separator className="my-12" />
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h2 className="mb-6 text-2xl font-bold">Restaurantes similares</h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {similarRestaurants.map((r, index) => (
                  <RestaurantCard key={r.id} restaurant={r} index={index} />
                ))}
              </div>
            </motion.section>
          </>
        )}
      </div>

      <footer className="border-t bg-muted/50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Mesa247 - Tu guia gastronomica en Lima</p>
        </div>
      </footer>
    </div>
  )
}
