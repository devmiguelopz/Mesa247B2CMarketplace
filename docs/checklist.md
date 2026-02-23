# Checklist del Proyecto - Mesa247

Este documento registra el estado actual del proyecto Mesa247 B2C Marketplace: que se implemento, que quedo pendiente por limitaciones de tiempo, y los proximos pasos para produccion.

---

## Implementado (todo esto esta hecho y funcional)

### Web

#### Fake API (`web/src/api/`)

- [x] `fake-api.ts` con 4 funciones: `fetchRestaurants()`, `fetchRestaurantBySlug()`, `fetchFeaturedRestaurants()`, `fetchAllTags()`
- [x] `setForceError()` para forzar errores en testing
- [x] Latencia simulada 200-600ms aleatorio
- [x] Simulacion de errores 5% probabilidad
- [x] Filtrado por: `q` (busqueda), `category`, `priceRange`, `minRating`, `tags`, `isOpen`
- [x] Sorting por: `rating_desc`, `distance_asc`, `price_asc`, `price_desc`, `name_asc`, `newest`
- [x] Paginacion con `page` y `pageSize`
- [x] `types.ts` con interfaces: `FakeApiParams`, `PaginatedMeta`, `PaginatedResponse<T>`, `RestaurantListResponse`, `RestaurantDetailResponse`
- [x] `data/restaurants.json` con 38 restaurantes variados (PE, CO, MX, US)

#### Features (`web/src/features/`)

- [x] `restaurants/hooks/useRestaurants.ts` - `useInfiniteQuery` con paginacion infinita
- [x] `restaurants/hooks/useRestaurantDetail.ts` - `useQuery` by slug, trackea `RestaurantViewed`
- [x] `restaurants/hooks/usePrefetchRestaurant.ts` - prefetch para optimizar navegacion en hover
- [x] `restaurants/components/RestaurantCard.tsx` - memoizado con `React.memo`, variantes A/B via `useExperiment`, trackea `RestaurantCardClicked`
- [x] `restaurants/components/RestaurantCardSkeleton.tsx` - skeleton loading
- [x] `search/components/SearchBar.tsx` - debounce con `useDebounce`
- [x] `filters/components/FiltersSheet.tsx` - categoria, precio, rating, tags, abierto ahora (shadcn Sheet)
- [x] `filters/components/SortSelector.tsx` - 5 criterios de ordenamiento

#### Paginas (`web/src/pages/`)

- [x] `RestaurantListPage.tsx` - infinite scroll, URL state sync con `useSearchParams`, tracking de pagina
- [x] `RestaurantDetailPage.tsx` - con `Intl.NumberFormat` para moneda, `Intl.DateTimeFormat` para horario con timezone
- [x] `NotFoundPage.tsx` - pagina 404

#### Hooks compartidos (`web/src/hooks/`)

- [x] `useDebounce.ts` - debounce generico
- [x] `useTrackEvent.ts` - hook para tracking de eventos
- [x] `useTrackScreenView.ts` - hook para tracking de pantallas

#### Lib (`web/src/lib/`)

- [x] `query-keys.ts` - factory: `restaurantKeys.all`, `.lists()`, `.list(params)`, `.details()`, `.detail(slug)`, `.featured()`, `.tags()`
- [x] `query-client.ts` - `staleTime: 5min`, `gcTime: 30min`, `refetchOnWindowFocus: false`
- [x] `atoms.ts` - `searchQueryAtom`, `activeFiltersAtom`, `activeSortAtom`, `isFiltersSheetOpenAtom`
- [x] `utils.ts` - `cn()` para clsx/tailwind merge

#### Tipos (`web/src/types/`)

- [x] `Restaurant`, `DaySchedule`, `RestaurantCategory` (12 tipos)
- [x] `SortCriteria`, `RestaurantFilters`
- [x] Constantes: `CATEGORY_LABELS`, `CATEGORY_EMOJIS`, `PRICE_RANGE_LABELS`, `SORT_OPTIONS`

#### Tracking (`web/src/tracking/`)

- [x] `analytics.ts` - facade: `track()`, `identify()`, `screen()`, `setAnalyticsProvider()`
- [x] `types.ts` - `AnalyticsProvider` interface, `TrackEventName` union type
- [x] `providers/console.provider.ts` - `ConsoleProvider` para desarrollo
- [x] Eventos: `SearchPerformed`, `FilterApplied`, `SortChanged`, `RestaurantCardClicked`, `LoadMoreClicked`, `RestaurantViewed`, `ExperimentExposed`, `PageViewed`

#### Experiments (`web/src/experiments/`)

- [x] `experiment-service.ts` - `getVariant()`, `clearExperiments()` con localStorage
- [x] `experiments.config.ts` - `RESTAURANT_CARD_EXPERIMENT` (A/B), `EXPERIMENTS[]`, `DEFAULT_FEATURE_FLAGS`
- [x] `types.ts` - `ExperimentName`, `ExperimentVariant`, `ExperimentAssignment`, `ExperimentConfig`
- [x] `hooks/useExperiment.ts` - hook para obtener variante

#### Observabilidad (`web/src/observability/`)

- [x] `logger.ts` - `Logger` interface + console implementation
- [x] `metrics.ts` - `Metrics` interface + console implementation
- [x] `error-reporter.ts` - `ErrorReporter` interface + console implementation (preparado para Sentry)
- [x] `error-boundary.tsx` - React Error Boundary con `errorReporter`

#### Componentes (`web/src/components/`)

- [x] shadcn/ui instalados: `badge`, `button`, `card`, `checkbox`, `dialog`, `input`, `select`, `slider`, `sheet`, `popover`, `separator`, `skeleton`, `sonner`
- [x] `EmptyState.tsx` - estado vacio generico
- [x] `ErrorState.tsx` - estado de error con retry

#### Stack

- [x] React 19, TanStack Query 5.90.21, React Router v7, Jotai 2.18.0, React Hook Form 7.71.2
- [x] Tailwind CSS v4, Motion 12.34.3, Sonner 2.0.7

---

### Mobile

#### App (Expo Router file-based) (`mobile/app/`)

- [x] `_layout.tsx` - `SafeAreaProvider`, `QueryClientProvider`, `JotaiProvider`, `ErrorBoundary`, `AppInitializer`
  - [x] Init experiments con `initExperiments()`
  - [x] Feature flags con `getFeatureFlags()` -> atom
  - [x] `analytics.identify()` al iniciar
  - [x] Trackea `AppOpened` con timestamp
  - [x] Header styling: `headerBackTitle: 'Volver'`, `headerTintColor: '#FF6B35'`
- [x] `(tabs)/_layout.tsx` - 2 tabs: "Inicio" + "Buscar", color activo `#FF6B35`
- [x] `(tabs)/index.tsx` - HomeScreen
  - [x] `FlashList` v2 con `drawDistance`, `getItemType` para reciclado optimizado por variante A/B
  - [x] Integra `SearchBar`, `FilterSheet`, `SortPicker`, `RestaurantCard` A/B via `useExperiment`
  - [x] Trackea `PageChanged` en load more
- [x] `(tabs)/search.tsx` - SearchScreen
  - [x] Debounce 400ms
  - [x] Empty states diferenciados (sin busqueda vs sin resultados)
  - [x] Error state con retry cuando la API falla
  - [x] Trackea `SearchScreen`
- [x] `restaurant/[id].tsx` - DetailScreen
  - [x] Hero con `expo-image`
  - [x] Secciones: nombre, badge abierto/cerrado, rating, categoria, precio, distancia, descripcion, tags
  - [x] Info card: direccion, telefono, pais, moneda con `Intl.NumberFormat`
  - [x] Horario formateado con `Intl.DateTimeFormat` usando timezone del restaurante via `formatScheduleTime()`
  - [x] Coordenadas
  - [x] Trackea `RestaurantDetail`

#### Features por dominio (`mobile/features/`)

- [x] `restaurants/components/RestaurantCard.tsx` - memoizado con `React.memo`, variante A (compacta 112px) / B (extendida 300px), `Link` a `/restaurant/${id}`
- [x] `restaurants/components/RestaurantCardSkeleton.tsx` - Skeleton 2 variantes (compact/extended)
- [x] `restaurants/hooks/useRestaurants.ts` - `useInfiniteQuery` con `placeholderData: keepPreviousData` para transiciones suaves, retorna `restaurants`, `totalCount`, `isLoading`, `isFetching`, `isFetchingNextPage`, `hasNextPage`, `fetchNextPage`, `refetch`, `error`, `isError`. Trackea `SearchPerformed`. Observabilidad: `logger.info` en busqueda, `logger.warn` en error
- [x] `restaurants/hooks/useRestaurantDetail.ts` - `useQuery` by id, `staleTime: 10min`. Trackea `RestaurantViewed` con `restaurantId`, `name`, `category`. Observabilidad: `logger.info` en carga, `logger.warn` en error
- [x] `restaurants/index.ts` - barrel export
- [x] `search/components/SearchBar.tsx` - TextInput nativo, debounce interno, boton clear, icono search, color `#f5f5f5`
- [x] `search/index.ts` - barrel export
- [x] `filters/components/FilterSheet.tsx` - Modal: categoria (single), priceRange (picker), minRating (slider), tags (multi-select). Apply/Clear
- [x] `filters/components/SortPicker.tsx` - Modal: `rating_desc`, `distance_asc`, `price_asc`, `price_desc`, `name_asc`
- [x] `filters/hooks/useFilters.ts` - `filters`, `sort`, `searchQuery`, `activeFiltersCount`. Acciones: `applyFilters()`, `applySort()`, `clearFilters()`, `setSearchQuery()`. Usa Jotai atoms. Observabilidad: `logger.info` en filtros y sort
- [x] `filters/index.ts` - barrel export

#### Componentes compartidos (`mobile/components/`)

- [x] `EmptyState.tsx` - props: `title`, `message`
- [x] `ErrorBoundary.tsx`

#### Hooks compartidos (`mobile/hooks/`)

- [x] `useDebounce.ts` - generico `useDebounce<T>(value, delay)`

#### Atoms (`mobile/atoms/`)

- [x] `filtersAtom`, `sortAtom`, `searchQueryAtom`, `activeFiltersCountAtom` (derivado)
- [x] `isFilterSheetOpenAtom`
- [x] `featureFlagsAtom`, `restaurantCardVariantAtom` (en `experiments/atoms.ts`)

#### Lib (`mobile/lib/`)

- [x] `query-client.ts` - configuracion QueryClient
- [x] `query-keys.ts` - `restaurantKeys.all`, `.list(params)`, `.detail(id)`
- [x] `format.ts` - `formatCurrency` (Intl.NumberFormat), `formatScheduleTime` (Intl.DateTimeFormat con timezone), `formatRating()`, `formatDistance()`, `formatPriceRange()`, `formatReviewCount()`

#### Tracking (`mobile/tracking/`)

- [x] Analytics facade identico a web
- [x] `ConsoleProvider`

#### Experiments (`mobile/experiments/`)

- [x] AsyncStorage persistencia
- [x] `initExperiments()` en `_layout.tsx`
- [x] `getVariant()`, `getFeatureFlags()`, `resetExperiment()`, `resetAllExperiments()`
- [x] `hooks/useExperiment.ts` - hook reutilizable para obtener variante por experiment id
- [x] Atoms: `featureFlagsAtom`, `restaurantCardVariantAtom`
- [x] Config: `RESTAURANT_CARD_EXPERIMENT` (A/B), `EXPERIMENTS[]`

#### Observabilidad (`mobile/observability/`)

- [x] `ConsoleLogger`, `ConsoleMetrics`, `ConsoleErrorReporter` como singletons
- [x] Exports: `logger`, `metrics`, `errorReporter`
- [x] Integrado en hooks: `useRestaurants` (logger.info/warn), `useRestaurantDetail` (logger.info/warn), `useFilters` (logger.info)
- [x] Integrado en fake-api: `metrics.timing()`, `metrics.increment()` para latencia y errores

#### Stack

- [x] Expo SDK 52, React Native 0.76.5, Expo Router v4
- [x] TanStack Query 5.62.7, Jotai 2.10.3, React Hook Form 7.54.2
- [x] FlashList 2.2.2, AsyncStorage 2.1.0, Expo Image

---

## Pendiente (no implementado, limitaciones de tiempo)

### Testing

- [x] Tests unitarios mobile (Jest): `fake-api.test.ts` (12 tests), `experiment-service.test.ts` (8 tests), `format.test.ts` (16 tests incluyendo formatScheduleTime)
- [x] Tests unitarios web (Vitest): `fake-api.test.ts`, `experiment-service.test.ts`
- [x] Configuracion `vitest.config.ts` para web
- [ ] Tests de componentes (Testing Library) - no implementados
- [ ] Tests de integracion de pantallas - no implementados
- [ ] Tests E2E (Playwright web / Detox mobile) - no configurado

### Integraciones reales

- [ ] Sentry web (`@sentry/react`) - solo interfaz `ErrorReporter` preparada
- [ ] Crashlytics mobile (`@react-native-firebase/crashlytics`) - solo interfaz preparada
- [ ] Plataforma de feature flags (LaunchDarkly/Statsig) - solo sistema local con storage
- [ ] Analytics real (Segment/Amplitude) - solo `ConsoleProvider`

### i18n

- [ ] i18n completo con react-i18next - solo formatters `Intl` implementados
- [ ] Archivos de traduccion en namespaces - estructura disenada pero no creada
- [ ] Cambio de idioma en runtime

### Performance avanzada

- [x] FlashList v2 mobile (`@shopify/flash-list` ^2.2.2) con `drawDistance` y `getItemType`
- [ ] Virtualizacion web (TanStack Virtual / react-virtuoso) - HTML nativo
- [ ] Image caching avanzado - expo-image soporta pero no configurado explicitamente
- [ ] Bundle analysis - sin `rollup-plugin-visualizer`

### Funcionalidades adicionales

- [ ] Offline support mobile (NetInfo + persistQueryClient)
- [ ] Deep linking configurado
- [ ] Push notifications
- [ ] Dark mode completo (toggle `ThemeToggle` implementado en web, pendiente estilos dark completos en todas las paginas)
- [ ] PWA (service worker, manifest)
- [ ] CI/CD pipeline (GitHub Actions configurado)

---

## Proximos pasos para produccion

### Prioridad Alta (antes de lanzar)

| Tarea | Esfuerzo | Que hacer |
|-------|----------|-----------|
| **Conectar API real** | 8-16h | Reemplazar `fake-api.ts` con llamadas reales. Solo cambiar `fetchRestaurants()` etc. Los hooks y componentes no cambian. |
| **Integrar Sentry** | 4h | `npm i @sentry/react @sentry/vite-plugin`. Crear `SentryErrorReporter` que implemente la interfaz existente. |
| **Integrar Crashlytics** | 4h | `npm i @react-native-firebase/crashlytics`. Crear `CrashlyticsErrorReporter`. |
| **Tests criticos** | 16h | Implementar tests del `testing-plan.md`: `useRestaurants`, `experiment-service`, `useDebounce`, `ErrorBoundary`. |
| **CI/CD pipeline** | 8h | GitHub Actions: `typecheck` -> `lint` -> `test` -> `build` -> deploy Vercel/Expo EAS. |
| **Revision de seguridad** | 4h | Validar inputs, sanitizar datos, headers de seguridad, HTTPS. |

### Prioridad Media (primer mes)

| Tarea | Esfuerzo | Que hacer |
|-------|----------|-----------|
| **Analytics real** | 4h | Instalar Segment SDK. Crear `SegmentProvider`. Llamar `setAnalyticsProvider()`. |
| **Feature flags externos** | 8h | Instalar LaunchDarkly/Statsig SDK. Reemplazar `getVariant()` con SDK. |
| **Image optimization** | 4h | CDN con transformaciones (Cloudinary, imgix). Headers de cache. |
| **E2E tests** | 8h | Playwright para web: busqueda, filtros, detalle. |
| **Monitoring APM** | 4h | DataDog o NewRelic para metricas de performance. |

### Prioridad Baja (backlog)

| Tarea | Esfuerzo | Que hacer |
|-------|----------|-----------|
| **i18n completo** | 16h | react-i18next, archivos de traduccion, cambio de idioma. |
| **Offline support mobile** | 16h | NetInfo, persistQueryClient con AsyncStorage, UI de sync. |
| **PWA web** | 8h | Service worker, manifest, instalacion. |
| **Virtualizacion web** | 4h | TanStack Virtual o react-virtuoso para listas largas. |
| **Dark mode** | 8h | CSS variables, toggle, persistencia de preferencia. |

---

## Notas de handoff

Para quien continue el proyecto:

1. **Leer ADRs primero** (`docs/adr/`) - Contexto de todas las decisiones arquitectonicas
2. **Revisar diagramas.md** - Entender el flujo de datos visualmente con Mermaid
3. **Fake API es el punto de entrada** - Todo pasa por `api/fake-api.ts`. Cambiar esos 4 funciones para conectar API real.
4. **TanStack Query es central** - Cache, refetching, estados, infinite scroll. No reinventar.
5. **Feature flags son locales** - localStorage web, AsyncStorage mobile. Facil migrar a LaunchDarkly.
6. **Tracking es console.log** - Solo sustituir el provider con `setAnalyticsProvider(segmentProvider)`.
7. **Tests unitarios implementados** - fake-api, experiments y format cubiertos. Faltan tests de componentes y pantallas, usar `testing-plan.md` como guia.
8. **Observabilidad es interfaces** - `Logger`, `Metrics`, `ErrorReporter` ya definidas. Solo crear implementaciones reales.

---

## Versiones de dependencias principales

### Web

| Dependencia | Version |
|-------------|---------|
| React | 19.x |
| TanStack Query | 5.90.21 |
| React Router | 7.x |
| Jotai | 2.18.0 |
| React Hook Form | 7.71.2 |
| Tailwind CSS | 4.x |
| Motion | 12.34.3 |

### Mobile

| Dependencia | Version |
|-------------|---------|
| Expo SDK | 52 |
| React Native | 0.76.5 |
| Expo Router | 4.x |
| TanStack Query | 5.62.7 |
| Jotai | 2.10.3 |
| React Hook Form | 7.54.2 |
| AsyncStorage | 2.1.0 |
| Expo Image | latest |
