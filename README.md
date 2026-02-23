# Mesa247 B2C Marketplace

Plataforma marketplace B2C para restaurantes. Permite a los usuarios buscar, filtrar y explorar restaurantes con funcionalidades de tracking de comportamiento, experimentos A/B y feature flags.

Referencia visual: [mesa247.pe](https://mesa247.pe)

---

## Que es este proyecto

Mesa247 es una implementacion tecnica de un marketplace de restaurantes que demuestra:

- **Arquitectura frontend moderna** - Feature-based, separacion de concerns clara
- **State management hibrido** - TanStack Query v5 (server), URL params, Jotai (UI), React Hook Form (forms)
- **Observabilidad** - Logging, metricas, error reporting con interfaces abstractas
- **Experimentacion** - Feature flags y A/B testing con persistencia
- **Multi-tenant ready** - Campos de tenant, pais, moneda, timezone en el modelo de datos
- **Performance optimizada** - React.memo, FlashList v2, infinite scroll, debounce, prefetch

El proyecto contiene dos aplicaciones independientes:

| App | Stack | Proposito |
|-----|-------|-----------|
| **Web** | Vite + React 19 + shadcn/ui | SPA para desktop/mobile browsers |
| **Mobile** | Expo SDK 52 + React Native | App nativa iOS/Android |

Ambas apps consumen la misma Fake API y comparten patrones arquitectonicos, pero tienen codebases separados optimizados para cada plataforma.

---

## Como correr el proyecto

### Prerrequisitos

- Node.js 20+ (recomendado 24.x, ver `.nvmrc`)
- npm 9+ o pnpm 8+
- iOS Simulator (Mac) o Android Emulator para mobile

### Web

```bash
cd web
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

**Comandos disponibles:**

```bash
npm run dev          # Desarrollo con HMR
npm run build        # Build de produccion
npm run preview      # Preview del build
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint
npm run format:check # Prettier check
npm run format       # Prettier fix
```

### Mobile

```bash
cd mobile
npm install
npx expo start
```

Escanea el QR con Expo Go, o presiona `i` para iOS Simulator / `a` para Android Emulator.

**Comandos disponibles:**

```bash
npx expo start            # Dev server
npx expo start --ios      # Abre en iOS Simulator
npx expo start --android  # Abre en Android Emulator
npm run typecheck         # TypeScript strict check
npm run lint              # ESLint
```

---

## Estructura del proyecto

```
/
├── web/                        # App web (Vite + React 19)
│   └── src/
│       ├── api/                # Fake API layer
│       │   ├── data/           # restaurants.json (38 restaurantes: PE, CO, MX, US)
│       │   ├── fake-api.ts     # fetchRestaurants, fetchRestaurantBySlug, etc.
│       │   └── types.ts        # FakeApiParams, PaginatedResponse<T>
│       ├── components/
│       │   ├── ui/             # shadcn/ui (13+ componentes)
│       │   ├── EmptyState.tsx
│       │   └── ErrorState.tsx
│       ├── features/           # Features por dominio
│       │   ├── restaurants/    # hooks/ (useRestaurants, useRestaurantDetail) + components/ (RestaurantCard)
│       │   ├── search/         # components/ (SearchBar)
│       │   └── filters/        # components/ (FiltersSheet, SortSelector)
│       ├── hooks/              # useDebounce, useTrackEvent, useTrackScreenView
│       ├── lib/                # query-keys, query-client, atoms, utils
│       ├── tracking/           # analytics facade + ConsoleProvider
│       ├── experiments/        # getVariant(), useExperiment, configs
│       ├── observability/      # logger, metrics, error-reporter, error-boundary
│       ├── types/              # Restaurant, DaySchedule, RestaurantCategory, etc.
│       └── pages/              # RestaurantListPage, RestaurantDetailPage, NotFoundPage
│
├── mobile/                     # App mobile (Expo SDK 52 + RN)
│   ├── app/                    # Rutas (Expo Router file-based)
│   │   ├── _layout.tsx         # Root: providers, ErrorBoundary, AppInitializer
│   │   ├── (tabs)/             # Bottom tabs: "Inicio" + "Buscar"
│   │   │   ├── index.tsx       # HomeScreen con FlashList optimizado
│   │   │   └── search.tsx      # SearchScreen con debounce
│   │   └── restaurant/
│   │       └── [id].tsx        # DetailScreen con expo-image
│   ├── api/                    # Fake API (identica a web)
│   ├── features/               # Features por dominio
│   │   ├── restaurants/        # hooks/ (useRestaurants, useRestaurantDetail) + components/ (RestaurantCard)
│   │   ├── search/             # components/ (SearchBar)
│   │   └── filters/            # hooks/ (useFilters) + components/ (FilterSheet, SortPicker)
│   ├── components/             # Compartidos: EmptyState, ErrorBoundary
│   ├── hooks/                  # useDebounce
│   ├── atoms/                  # isFilterSheetOpenAtom
│   ├── lib/                    # query-keys, query-client, format (Intl utilities)
│   ├── tracking/               # analytics facade + ConsoleProvider
│   ├── experiments/            # initExperiments, getVariant, atoms
│   ├── observability/          # ConsoleLogger, ConsoleMetrics, ConsoleErrorReporter
│   └── types/                  # Restaurant types
│
└── docs/                       # Documentacion
    ├── adr/
    │   ├── ADR-001.md          # Estructura del proyecto y capas
    │   ├── ADR-002.md          # Server state + caching + estado global
    │   └── ADR-003.md          # Observabilidad + tracking + feature flags
    ├── diagramas.md            # 5 diagramas Mermaid
    ├── testing-plan.md         # Plan de testing (Vitest, Jest, Playwright, Detox)
    ├── checklist.md            # Que se hizo, pendiente, proximos pasos
    └── ai-log.md               # Registro de uso de IA
```

---

## Arquitectura - Separacion de responsabilidades

| Capa | Web | Mobile | Responsabilidad |
|------|-----|--------|-----------------|
| **Rutas** | `pages/` | `app/` | Composicion de features, navegacion |
| **Features** | `features/restaurants/` `search/` `filters/` | `features/restaurants/` `search/` `filters/` | Logica de negocio + UI especifica del dominio |
| **UI** | `components/ui/` (shadcn) | `components/` (EmptyState, ErrorBoundary) | Componentes reutilizables compartidos |
| **Hooks** | `hooks/` | `hooks/` | useDebounce (compartidos) |
| **Lib** | `lib/` | `lib/` | query-client, atoms, formatters |
| **API** | `api/fake-api.ts` | `api/fake-api.ts` | Acceso a datos (Fake API hoy, API real manana) |
| **Tracking** | `tracking/` | `tracking/` | Analytics facade con provider pattern |
| **Experiments** | `experiments/` | `experiments/` | Feature flags A/B con persistencia |
| **Observability** | `observability/` | `observability/` | Logger, Metrics, ErrorReporter |

---

## Manejo de estado

Separacion estricta por tipo de estado:

| Tipo de estado | Herramienta | Archivos | Ejemplo |
|----------------|-------------|----------|---------|
| **Server state** | TanStack Query v5 | `useRestaurants.ts`, `useRestaurantDetail.ts` | Lista paginada, detalle de restaurante |
| **URL state** | URL Search Params | `RestaurantListPage.tsx` | `?q=pizza&sort=rating_desc&page=2` |
| **UI state** | Jotai | `lib/atoms.ts`, `experiments/atoms.ts` | Modal abierto, variante A/B asignada |
| **Form state** | React Hook Form | `FiltersSheet.tsx`, `SearchBar.tsx` | Inputs de filtros antes de aplicar |

**Por que esta separacion:**
- URL state permite compartir links con filtros aplicados
- Server state en TanStack Query da cache automatico y stale-while-revalidate
- Jotai es mas ligero que Zustand para toggles simples (2.6kb vs 4kb)
- React Hook Form evita re-renders innecesarios con inputs uncontrolled

---

## Caching con TanStack Query v5

### Query Keys Factory

Implementacion real en `lib/query-keys.ts`:

```typescript
export const restaurantKeys = {
  all: ['restaurants'] as const,
  lists: () => [...restaurantKeys.all, 'list'] as const,
  list: (params: FakeApiParams) => [...restaurantKeys.lists(), params] as const,
  details: () => [...restaurantKeys.all, 'detail'] as const,
  detail: (slug: string) => [...restaurantKeys.details(), slug] as const,
  featured: () => [...restaurantKeys.all, 'featured'] as const,
  tags: () => [...restaurantKeys.all, 'tags'] as const,
}
```

Beneficios:
- Invalidacion selectiva: `queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() })`
- Autocomplete en IDE
- Sin typos en strings

### Configuracion de tiempos

| Configuracion | Valor | Justificacion |
|---------------|-------|---------------|
| `staleTime` (listas) | 5 minutos | Los restaurantes no cambian frecuentemente |
| `staleTime` (detalles) | 10 minutos | El detalle es aun mas estable |
| `gcTime` | 30 minutos | Mantiene datos para back/forward navigation |
| `refetchOnWindowFocus` | false | Fake API no tiene datos real-time |

**Nota de migracion v4 a v5:**
- `cacheTime` se renombro a `gcTime` (garbage collection time)
- `keepPreviousData: true` se reemplazo por `placeholderData: keepPreviousData`
- `onSuccess`, `onError`, `onSettled` fueron removidos de useQuery (usar useEffect)

---

## Performance

### Implementado

| Tecnica | Donde | Impacto |
|---------|-------|---------|
| **React.memo** | `RestaurantCard` (web + mobile) | Evita re-renders innecesarios |
| **FlashList v2** | Mobile `index.tsx`, `search.tsx` | Reciclaje de celdas, `drawDistance`, `getItemType` por variante A/B |
| **Debounce busqueda** | `SearchBar` | 400ms para reducir llamadas API |
| **Prefetch en hover** | Web `RestaurantCard` | Detalle carga instantaneo |
| **useInfiniteQuery** | Listados | Paginacion server-side, scroll infinito |
| **placeholderData** | Transiciones | Sin spinners entre paginas (keepPreviousData) |

### Por que no virtualizacion web hoy

La virtualizacion (TanStack Virtual, react-virtuoso) agrega complejidad significativa:

- Requiere alturas fijas o medidas pre-calculadas para cada card
- Rompe la semantica HTML nativa (`grid` + scroll natural)
- Agrega una dependencia extra (~8kb para TanStack Virtual)
- El layout de 3 columnas con cards de altura variable hace el calculo de offsets no trivial

**La decision fue no virtualizar porque:**

1. Con `useInfiniteQuery` + `pageSize: 12`, el DOM nunca tiene mas de ~60-80 cards simultaneamente
2. El navegador maneja eficientemente grids de ese tamano con `lazy` loading en imagenes
3. `React.memo` en `RestaurantCard` evita re-renders innecesarios

**Cuando virtualizar:** Si el catalogo crece a +1000 items visibles simultaneamente (ej. vista "todos los restaurantes" sin paginacion), se adoptaria `@tanstack/react-virtual` con `estimateSize` por variante de card.

### Performance mobile — Problemas tipicos de React Native y como se abordan

#### Re-renders innecesarios

El problema mas comun en RN es que cambios de estado en un componente padre provocan re-renders en toda la lista. Las estrategias aplicadas:

| Tecnica | Donde | Como funciona |
|---------|-------|---------------|
| `React.memo` | `RestaurantCard`, `RestaurantCardCompact`, `RestaurantCardExtended` | Evita re-render si props no cambian (shallow comparison) |
| `useCallback` | `renderItem`, `keyExtractor`, `handleLoadMore` | Estabiliza referencias de funciones pasadas a FlashList |
| Jotai atoms granulares | `filtersAtom`, `sortAtom`, `searchQueryAtom` | Solo los componentes suscritos a un atom se re-renderizan, no toda la pantalla |
| `useInfiniteQuery` | `useRestaurants` | TanStack Query gestiona el cache; cambios de pagina no provocan re-render de items existentes |

#### Listas optimizadas con FlashList v2

Se usa FlashList v2 (`@shopify/flash-list` ^2.2.2) en lugar de FlatList estandar. FlashList aporta reciclaje de celdas nativo (similar a UICollectionView/RecyclerView), manteniendo 60 FPS consistente incluso con listas largas. Las optimizaciones aplicadas en `HomeScreen` y `SearchScreen`:

```typescript
<FlashList
  drawDistance={300}                                           // Pre-renderiza items 300px fuera del viewport
  getItemType={() => cardVariant === 'B' ? 'extended' : 'compact'} // Reciclaje optimizado por tipo de celda A/B
  keyExtractor={keyExtractor}                                  // Funcion estable con useCallback
  onEndReachedThreshold={0.5}                                  // Trigger de paginacion al 50% del final
/>
```

**Por que FlashList y no FlatList:** FlashList v2 recicla celdas automaticamente sin necesidad de configurar `windowSize`, `maxToRenderPerBatch` o `getItemLayout` manualmente. `getItemType` le indica a FlashList que hay dos tipos de celda (compact 112px, extended 300px por el experimento A/B), evitando reciclaje incorrecto entre variantes. `drawDistance={300}` controla cuantos pixeles fuera del viewport se pre-renderizan, balanceando memoria vs fluidez de scroll.

**FlashList v2 vs v1:** En v1 era necesario definir `estimatedItemSize` para dar hints de sizing al engine. En v2, el motor de layout calcula dimensiones automaticamente tras el primer render y `getItemType` reemplaza esa necesidad al agrupar celdas por tipo, permitiendo reciclaje preciso sin estimaciones manuales. Para casos avanzados, v2 expone `overrideItemLayout` para ajustar `span` en grids multi-columna.

#### Carga de imagenes

Se usa `expo-image` (basado en SDWebImage/Glide) en lugar de `<Image>` nativo por:

- **Cache automatico**: Maneja cache en disco y memoria sin configuracion adicional
- **Transiciones suaves**: Propiedad `transition={200}` para fade-in al cargar
- **Formatos modernos**: Soporte nativo de WebP, AVIF sin polyfills
- **Prefetch**: expo-image soporta `Image.prefetch(url)` para precarga en background
- **Content fit**: `contentFit="cover"` sin recalculos de layout

En produccion con CDN real, se agregarian: headers `Cache-Control` con max-age largo, URLs con transformaciones de tamano (ej. Cloudinary `w_200,h_200,c_fill`), y `placeholder` con blurhash para percepcion de carga instantanea.

### Roadmap de performance

| Tecnica | Beneficio | Cuando implementar |
| --- | --- | --- |
| TanStack Virtual | Virtualizacion web | Listas de 1000+ items |
| expo-image caching + CDN | Cache de imagenes con transformaciones | CDN real con headers correctos |
| Bundle splitting | Carga inicial rapida | Bundle > 200kb |
| Hermes bytecode precompilado | Reduccion de TTI en cold start | Build de produccion |

---

## Multi-tenant / Internacionalizacion / Timezones

### Campos del modelo de datos

Cada restaurante incluye campos de multi-tenancy:

```typescript
interface Restaurant {
  id: string
  name: string
  // ... otros campos
  tenantId: string     // Identificador del tenant (ej: "pe", "co", "mx")
  country: string      // PE, CO, MX, AR, CL, US
  currency: string     // PEN, COP, MXN, USD
  timezone: string     // America/Lima, America/Bogota, etc.
  coordinates: { lat: number; lng: number }
}
```

### Formateo con Intl

**Moneda** (`lib/format.ts` en mobile):

```typescript
const COUNTRY_LOCALE_MAP: Record<string, string> = {
  PE: 'es-PE',
  CO: 'es-CO',
  MX: 'es-MX',
  US: 'en-US',
}

export const formatCurrency = (amount: number, currency: string, country: string): string => {
  const locale = COUNTRY_LOCALE_MAP[country] ?? 'es-PE'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

formatCurrency(45, 'PEN', 'PE') // "S/ 45"
formatCurrency(45, 'COP', 'CO') // "$ 45"
```

**Horario con timezone** (`RestaurantDetailPage.tsx` en web):

```typescript
const formatTime = (date: Date, timezone: string) => {
  return new Intl.DateTimeFormat('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone,
  }).format(date)
}
```

### Parametrizacion del tenant

El tenant se puede determinar por:

| Metodo | Ejemplo | Uso |
|--------|---------|-----|
| Subdominio | `peru.mesa247.com` | Multi-pais con dominios separados |
| Header | `X-Tenant-ID: pe` | API gateway routing |
| Config estatica | Build-time env var | Apps mobile por region |

### Por que Intl nativo y no librerias externas

Se evaluo `Intl.NumberFormat` / `Intl.DateTimeFormat` contra alternativas populares:

| Criterio | `Intl` (nativo) | `date-fns` / `luxon` | `currency.js` |
|----------|-----------------|----------------------|----------------|
| **Bundle size** | 0kb (built-in) | date-fns ~12kb, luxon ~23kb | ~3kb |
| **Soporte timezone** | Nativo con `timeZone` | Requiere date-fns-tz (+4kb) o luxon | No aplica |
| **Formato moneda** | Nativo con `currency` | No incluye | Formatos limitados |
| **Locales** | Todos (via OS/browser) | Subconjunto empaquetado | Manual |
| **Mantenimiento** | Estandar ECMA-402, sin updates | Dependencia activa | Dependencia activa |
| **Compatibilidad** | ES2020+ (todos los browsers modernos) | Tree-shakeable | Ligera |

**Decision:** Usar `Intl` nativo porque:
1. Zero-dependency — no agrega bytes al bundle
2. Soporte completo de locales y timezones sin polyfills en browsers modernos
3. El formato de moneda multi-pais (`PEN`, `COP`, `MXN`, `USD`) funciona out-of-the-box
4. El estandar ECMA-402 garantiza consistencia cross-platform

**Cuando migrar a librerias:** Si se necesita manipulacion compleja de fechas (ej. "hace 3 dias", duraciones, calendarios custom), se adoptaria `date-fns` por ser tree-shakeable. Para moneda, `Intl` cubre el 100% de los casos de un marketplace.

### Estrategia de i18n

Aunque la implementacion actual solo usa formatters `Intl`, el proyecto esta disenado para escalar a i18n completo:

**Libreria elegida:** `react-i18next` + `i18next`

**Justificacion:**
- Ecosistema maduro con soporte React (hooks, HOC, componentes)
- Lazy loading de namespaces (carga solo el idioma activo)
- Interpolacion y pluralizacion nativa
- Compatible con Expo (mobile) y Vite (web)

**Estructura de archivos de traduccion:**

```
web/src/i18n/
  locales/
    es-PE/
      common.json       # Textos genericos (botones, labels, estados)
      restaurants.json   # "Abierto ahora", "Cerrado", categorias
      filters.json       # Labels de filtros y sorting
      errors.json        # Mensajes de error
    en-US/
      common.json
      restaurants.json
      filters.json
      errors.json
  index.ts              # Configuracion i18next
```

**Namespaces:**

| Namespace | Contenido | Carga |
|-----------|-----------|-------|
| `common` | Botones, labels, estados genericos | Eager (siempre cargado) |
| `restaurants` | Categorias, badges, descripciones | Eager |
| `filters` | Labels de filtros, sorting, validaciones | Lazy (al abrir FiltersSheet) |
| `errors` | Mensajes de error, estados vacios | Lazy |

**Estrategia de fallback:**

```
es-CO → es-PE → es → en-US
```

1. Idioma especifico del pais (`es-CO`)
2. Idioma base del tenant (`es-PE` como default para LATAM)
3. Idioma raiz (`es`)
4. Fallback final (`en-US`)

**Deteccion del idioma:**
- Web: `navigator.language` + cookie de preferencia
- Mobile: `expo-localization` + AsyncStorage

---

## Analytics - Tracking

### Facade con provider pattern

El sistema de tracking usa una interfaz abstracta con provider intercambiable:

```typescript
interface AnalyticsProvider {
  track(eventName: string, payload?: Record<string, unknown>): void
  identify(userId?: string): void
  screen(screenName: string, payload?: Record<string, unknown>): void
}
```

**Uso:**

```typescript
import { track } from '@/tracking'

track('SearchPerformed', { query: 'sushi', resultsCount: 15 })
track('FilterApplied', { filterType: 'category', filterValue: 'japanese' })
track('RestaurantViewed', { restaurantId: '123', restaurantName: 'Sushi Sakura' })
```

### Eventos implementados

| Evento | Payload | Cuando se dispara |
|--------|---------|-------------------|
| `SearchPerformed` | `{ query, resultsCount }` | Usuario ejecuta busqueda |
| `FilterApplied` | `{ filterType, filterValue }` | Usuario aplica filtro |
| `SortChanged` | `{ sort }` | Usuario cambia criterio de orden |
| `RestaurantCardClicked` | `{ restaurantId, restaurantName }` | Click en card |
| `RestaurantViewed` | `{ restaurantId, restaurantName, slug }` | Usuario ve detalle |
| `LoadMoreClicked` | `{ page }` | Usuario carga mas resultados |
| `ExperimentExposed` | `{ experiment, variant }` | Primera exposicion a variante A/B |
| `AppOpened` | `{ timestamp }` | App mobile se abre |

### Cambiar a produccion

```typescript
import { setAnalyticsProvider } from '@/tracking'
import { AnalyticsBrowser } from '@segment/analytics-next'

const segment = AnalyticsBrowser.load({ writeKey: SEGMENT_KEY })

setAnalyticsProvider({
  track: (event, payload) => segment.track(event, payload),
  identify: (userId) => segment.identify(userId),
  screen: (name, payload) => segment.page(name, payload),
})
```

El codigo consumidor (`track('SearchPerformed', { query })`) no cambia.

---

## Observabilidad

### Interfaces abstractas

Tres interfaces principales con implementaciones console para desarrollo:

```typescript
interface Logger {
  info(message: string, context?: Record<string, unknown>): void
  warn(message: string, context?: Record<string, unknown>): void
  error(message: string, error?: Error, context?: Record<string, unknown>): void
}

interface Metrics {
  timing(name: string, durationMs: number): void
  increment(name: string, tags?: Record<string, string>): void
}

interface ErrorReporter {
  captureException(error: Error, context?: Record<string, unknown>): void
  captureMessage(message: string, level?: 'info' | 'warning' | 'error'): void
}
```

### Implementaciones de produccion (preparadas)

| Interfaz | Web (produccion) | Mobile (produccion) |
|----------|------------------|---------------------|
| Logger | Sentry breadcrumbs | Crashlytics logs |
| Metrics | DataDog/NewRelic | Firebase Performance |
| ErrorReporter | `@sentry/react` | `@react-native-firebase/crashlytics` |

### Integracion con Sentry y Crashlytics

El modulo usa provider pattern con funciones setter, identico al de tracking:

```typescript
import { setLogger, setMetrics, setErrorReporter } from '@/observability'
import Crashlytics from '@react-native-firebase/crashlytics'

setLogger({
  info: (msg, ctx) => Crashlytics().log(msg),
  warn: (msg, ctx) => Crashlytics().log(`[WARN] ${msg}`),
  error: (msg, err) => err && Crashlytics().recordError(err),
})

setErrorReporter({
  captureException: (error, ctx) => Crashlytics().recordError(error),
  captureMessage: (msg, level) => Crashlytics().log(`[${level}] ${msg}`),
})
```

El codigo consumidor (`logger.info(...)`, `errorReporter.captureException(...)`) no cambia.

### Error Boundaries

Implementados en ambas apps para capturar errores en el arbol de React:

- Root de la app (catch-all)
- Cada feature principal

### Alertas y dashboards

**SLOs propuestos:**

| SLO | Target | Metrica |
| --- | --- | --- |
| Error rate (web) | < 0.5% de requests | `errors.captureException` count / total requests |
| Error rate (mobile) | < 1% de sesiones con crash | Crashlytics crash-free sessions |
| API latency P95 | < 800ms | `metrics.timing('api.fetchRestaurants')` |
| TTI (Time to Interactive) | < 2s en 4G | Lighthouse / Web Vitals |

**Dashboards esperados en produccion:**

| Dashboard | Herramienta | Metricas |
| --- | --- | --- |
| Errores en tiempo real | Sentry (web) / Crashlytics (mobile) | Error count, stack traces, dispositivos afectados |
| Performance API | DataDog / NewRelic | Latencia P50/P95/P99, throughput, error rate |
| Feature flags | Statsig / LaunchDarkly | Exposicion por variante, conversion por experimento |
| Core Web Vitals | Google Search Console + Sentry Performance | LCP, FID, CLS por pagina |

**Flujo de alertas:**

1. Sentry detecta spike de errores (> 5x baseline en 5 min)
2. Alerta a canal `#mesa247-alerts` en Slack
3. PagerDuty escala si no hay ACK en 15 min
4. Dashboard de Sentry muestra: stack trace, breadcrumbs, release, dispositivo

---

## Experimentos A/B

### Sistema de feature flags

Flujo de asignacion:

1. `getVariant('restaurant_card_layout')` se llama al renderizar
2. Verificar storage (localStorage web / AsyncStorage mobile)
3. Si existe variante guardada: retornarla
4. Si no existe: asignar aleatoriamente 50/50, persistir
5. Trackear `ExperimentExposed` solo en primera asignacion
6. Retornar la variante para renderizar

### Experimento implementado

| Experimento | Variante A | Variante B |
|-------------|-----------|-----------|
| `restaurant_card_layout` | Card compacta (112px altura) | Card extendida (300px altura) |

**Uso:**

```typescript
import { useExperiment } from '@/experiments/hooks/useExperiment'

function RestaurantCard({ restaurant }) {
  const variant = useExperiment('restaurant_card_layout')

  if (variant === 'B') {
    return <ExtendedCard restaurant={restaurant} />
  }
  return <CompactCard restaurant={restaurant} />
}
```

### Escalar a produccion

El sistema esta diseado para migrar a plataformas enterprise:

| Plataforma | Beneficio |
|------------|-----------|
| LaunchDarkly | UI para gestionar flags, segmentacion, rollouts graduales |
| Statsig | A/B testing con analisis estadistico integrado |
| GrowthBook | Open source, self-hosted option |

La migracion requiere crear un nuevo provider que implemente la misma interfaz.

---

## Documentacion

| Documento | Contenido |
|-----------|-----------|
| [ADR-001](/docs/adr/ADR-001.md) | Estructura del proyecto y capas |
| [ADR-002](/docs/adr/ADR-002.md) | Server state + caching + estado global (TanStack Query v5 + Jotai) |
| [ADR-003](/docs/adr/ADR-003.md) | Observabilidad + tracking + feature flags |
| [Diagramas](/docs/diagramas.md) | Data flow, tracking pipeline, A/B flow, arquitectura, debounce (Mermaid) |
| [Testing Plan](/docs/testing-plan.md) | Niveles (unit/integration/E2E), herramientas, casos criticos |
| [Checklist](/docs/checklist.md) | Que se hizo, pendiente, proximos pasos |
| [AI Log](/docs/ai-log.md) | Uso de IA, prompts, decisiones no delegadas |

---

## Stack tecnologico completo

### Web

| Tecnologia | Version | Uso |
|------------|---------|-----|
| Vite | 5.x | Build tool |
| React | 19 | UI library |
| TypeScript | 5.x | Tipado estatico |
| shadcn/ui | latest | Componentes UI (13+) |
| React Router | 7.x | Routing |
| TanStack Query | 5.90.21 | Server state |
| Jotai | 2.18.0 | UI state |
| React Hook Form | 7.71.2 | Forms |
| Tailwind CSS | 4.x | Estilos |
| Motion | 12.34.3 | Animaciones |
| Sonner | 2.0.7 | Toasts |

### Mobile

| Tecnologia | Version | Uso |
|------------|---------|-----|
| Expo SDK | 52 | Framework |
| React Native | 0.76.5 | UI nativa |
| TypeScript | 5.x | Tipado estatico |
| Expo Router | 4.x | Routing (file-based) |
| TanStack Query | 5.62.7 | Server state |
| Jotai | 2.10.3 | UI state |
| React Hook Form | 7.54.2 | Forms |
| AsyncStorage | 2.1.0 | Persistencia local |
| Expo Image | latest | Imagenes con cache |

---

## Tradeoffs explicitos

| Decision | A favor de | En contra de | Por que |
|----------|------------|--------------|---------|
| **Codebases separados web/mobile** | Simplicidad, optimizacion por plataforma | Code sharing | Las diferencias web/mobile son sustanciales; compartir codigo introduce abstracciones innecesarias |
| **Jotai sobre Zustand** | Bundle size (2.6kb vs 4kb), API minima | Store centralizado | Para toggles de UI simples, atoms son mas directos |
| **Feature folders** | Cohesion de dominio, eliminacion limpia | Duplicacion entre features | Un desarrollador trabaja en una carpeta |
| **Fake API con latencia** | Testing realista, sin backend | Datos no reales | Permite iterar en UI sin dependencia de backend |
| **Console providers** | Desarrollo rapido, sin ruido en analytics | Sin datos reales | Se puede cambiar a produccion con una linea |
| **useInfiniteQuery** | UX de scroll infinito, cache de paginas | Mayor uso de memoria | Patron comun en marketplaces |

---

## Licencia

Proyecto con fines demostrativos. No destinado a produccion sin las integraciones reales (API, Sentry, Analytics, Feature Flags).
