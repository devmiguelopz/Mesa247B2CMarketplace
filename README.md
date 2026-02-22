# Mesa247 B2C Marketplace

Plataforma marketplace B2C para restaurantes. Permite a los usuarios buscar, filtrar y explorar restaurantes con funcionalidades de tracking de comportamiento, experimentos A/B y feature flags.

Referencia visual: [mesa247.pe](https://mesa247.pe)

---

## Overview

Este proyecto es una implementacion tecnica de un marketplace de restaurantes que demuestra:

- **Arquitectura frontend moderna** — Feature-based, separacion de concerns clara
- **State management hibrido** — TanStack Query (server), URL params, Jotai (UI), React Hook Form (forms)
- **Observabilidad** — Logging, metricas, error reporting con interfaces abstractas
- **Experimentacion** — Feature flags y A/B testing con persistencia
- **Multi-tenant ready** — Campos de tenant, pais, moneda, timezone en el modelo de datos

El proyecto contiene dos aplicaciones independientes:

| App | Stack | Proposito |
|-----|-------|-----------|
| **Web** | Vite + React 19 + shadcn/ui | SPA para desktop/mobile browsers |
| **Mobile** | Expo SDK 52 + React Native | App nativa iOS/Android |

Ambas apps consumen la misma Fake API y comparten patrones arquitectonicos, pero tienen codebases separados optimizados para cada plataforma.

---

## Como correr el proyecto

### Prerrequisitos

- Node.js 20+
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

## Arquitectura

### Estructura de directorios

```
/
├── web/                    # App web
│   └── src/
│       ├── api/            # Fake API layer
│       │   ├── data/       # JSON de restaurantes
│       │   ├── fake-api.ts # Simulador REST
│       │   └── types.ts    # Tipos de API
│       ├── components/     # UI reutilizable (shadcn + custom)
│       ├── features/       # Features por dominio
│       │   ├── restaurants/
│       │   ├── search/
│       │   └── filters/
│       ├── hooks/          # Hooks compartidos
│       ├── lib/            # Utilidades
│       ├── tracking/       # Analytics facade
│       ├── experiments/    # Feature flags
│       ├── observability/  # Logger, metrics, errors
│       ├── types/          # Tipos compartidos
│       └── pages/          # Rutas
├── mobile/                 # App mobile
│   ├── app/                # Rutas (Expo Router)
│   ├── api/                # Fake API
│   ├── components/         # UI nativa
│   ├── features/           # Features
│   └── ...                 # Misma estructura
└── docs/                   # Documentacion
    ├── adr/                # Architecture Decision Records
    ├── diagramas.md        # Diagramas Mermaid
    ├── testing-plan.md     # Plan de testing
    ├── checklist.md        # Estado del proyecto
    └── ai-log.md           # Registro de uso de IA
```

### Por que feature-based (no layer-based)

La arquitectura layer-based (components/, hooks/, services/) escala mal porque:

- Un feature queda disperso en multiples carpetas
- Cambios en un feature tocan 5+ directorios
- Eliminar un feature es tedioso

La arquitectura feature-based (`features/restaurants/`, `features/search/`) agrupa todo lo relacionado:

- Un desarrollador trabaja en una carpeta
- Eliminar un feature es borrar una carpeta
- La cohesion de dominio es evidente

**Tradeoff:** Hay duplicacion minima entre features (helpers similares). Elegimos duplicar antes que crear abstracciones prematuras.

Ver [ADR-001](/docs/adr/ADR-001.md) para mas detalle.

---

## Manejo de estado

Separacion estricta por tipo de estado:

| Tipo | Herramienta | Ejemplo | Por que |
|------|-------------|---------|---------|
| **Server state** | TanStack Query | Lista de restaurantes | Cache automatico, stale-while-revalidate, refetching |
| **URL state** | Search params | `?q=sushi&page=2` | URLs compartibles, historial del browser, persistencia |
| **UI state** | Jotai | Modal abierto, variante A/B | Atoms minimos, sin boilerplate, 3kb |
| **Form state** | React Hook Form | Inputs de filtros | Uncontrolled para performance, validacion integrada |

**Tradeoff Jotai vs Zustand:**

- Jotai: API de atoms bottom-up, mas minimalista, ideal para estado simple
- Zustand: Store top-down, mejor para estado complejo con acciones

Para toggles de UI y variantes A/B, Jotai es suficiente. Zustand se justificaria para un carrito de compras complejo.

Ver [ADR-002](/docs/adr/ADR-002.md) para mas detalle.

---

## Estrategia de caching con TanStack Query

### Query Keys Factory

Patron centralizado para keys consistentes:

```typescript
export const restaurantKeys = {
  all: ['restaurants'] as const,
  lists: () => [...restaurantKeys.all, 'list'] as const,
  list: (params: RestaurantListParams) => [...restaurantKeys.lists(), params] as const,
  details: () => [...restaurantKeys.all, 'detail'] as const,
  detail: (id: string) => [...restaurantKeys.details(), id] as const,
}
```

Beneficios:

- Invalidacion selectiva: `queryClient.invalidateQueries({ queryKey: restaurantKeys.lists() })`
- Autocomplete en IDE
- Sin typos en strings

### Configuracion de tiempos

| Config | Valor | Justificacion |
|--------|-------|---------------|
| `staleTime` (listados) | 5 min | Los restaurantes no cambian frecuentemente |
| `staleTime` (detalles) | 10 min | El detalle es aun mas estable |
| `gcTime`* | 30 min | Mantiene datos para back/forward navigation |
| `refetchOnWindowFocus` | false | Fake API no tiene datos real-time |

*Nota: `gcTime` reemplazo a `cacheTime` en TanStack Query v5.

### Transiciones suaves

Para evitar spinners entre paginas y filtros:

```typescript
import { keepPreviousData } from '@tanstack/react-query'

useQuery({
  queryKey: restaurantKeys.list({ page, filters }),
  queryFn: () => api.getRestaurants({ page, filters }),
  placeholderData: keepPreviousData,
})
```

El usuario ve los datos anteriores mientras cargan los nuevos, sin flash de loading.

---

## Performance

### Implementado hoy

| Tecnica | Donde | Impacto |
|---------|-------|---------|
| **Debounce en busqueda** | SearchBar | Reduce llamadas API de N a 1 |
| **keepPreviousData** | Paginacion/filtros | Sin loading spinners en transiciones |
| **React.memo** | RestaurantCard | Evita re-renders innecesarios |
| **FlatList optimizado** | Mobile | `keyExtractor`, `getItemLayout`, `windowSize` |
| **Prefetch en hover** | Cards web | Detalle carga instantaneo |

### Pendiente para produccion

| Tecnica | Beneficio | Cuando implementar |
|---------|-----------|-------------------|
| **react-virtuoso (web)** | Listas de 1000+ items | Cuando haya suficientes restaurantes |
| **FlashList (mobile)** | 60 FPS en listas largas | Reemplazar FlatList cuando haya lag |
| **Image caching** | Carga instantanea de imagenes vistas | Cuando hay CDN real |
| **Bundle splitting** | Carga inicial mas rapida | Cuando bundle > 200kb |

---

## Mobile — Performance y problemas tipicos de React Native

### Re-renders innecesarios

El problema mas comun en React Native es que un re-render en el componente padre regenera todas las referencias de funciones, causando que `React.memo` no ayude.

**Solucion aplicada:**

```typescript
const renderItem = useCallback(
  ({ item }: { item: Restaurant }) => (
    <RestaurantCard restaurant={item} variant={cardVariant} showDistance />
  ),
  [cardVariant]
)

const keyExtractor = useCallback((item: Restaurant) => item.id, [])
```

`useCallback` garantiza referencia estable entre renders. `RestaurantCard` esta envuelto en `React.memo`, por lo que no re-renderiza si `restaurant` e `variant` no cambian.

**En produccion:** usar `React.memo` con comparador personalizado para objetos de restaurantes que cambian parcialmente.

### Listas lentas

`FlatList` es lento por defecto porque renderiza mas elementos de los visibles y recalcula posiciones en cada render.

**Configuracion aplicada:**

```typescript
<FlatList
  keyExtractor={(item) => item.id}
  getItemLayout={(_, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
  windowSize={10}
  maxToRenderPerBatch={10}
  initialNumToRender={10}
  removeClippedSubviews
  onEndReachedThreshold={0.5}
  onEndReached={handleLoadMore}
/>
```

| Prop | Efecto | Por que |
|------|--------|---------|
| `getItemLayout` | Evita calculos de layout | FlatList salta directamente a la posicion correcta |
| `windowSize={10}` | Renderiza 5x viewport arriba y abajo | Reduce items activos en memoria |
| `removeClippedSubviews` | Desmonta items fuera de viewport | Libera memoria en listas largas |
| `maxToRenderPerBatch={10}` | Limita renders por frame | Mantiene 60 FPS durante scroll |

**Tradeoff con `removeClippedSubviews`:** en iOS puede causar flashes en scroll rapido. Probar en dispositivo real antes de habilitar en produccion.

**En produccion:** migrar a `FlashList` de Shopify. Reduce TTI en ~70% en listas grandes porque reutiliza componentes del pool en lugar de montar/desmontar.

### Carga de imagenes

El componente `Image` de React Native no tiene cache por defecto. En produccion cada scroll recarga las imagenes.

**Solucion actual:** `Image` con `resizeMode="cover"` y dimensiones fijas para evitar layout shifts.

**En produccion:**

```typescript
import FastImage from 'react-native-fast-image'

<FastImage
  source={{
    uri: restaurant.imageUrl,
    priority: FastImage.priority.normal,
    cache: FastImage.cacheControl.immutable,
  }}
  style={{ width: '100%', height: 200 }}
  resizeMode={FastImage.resizeMode.cover}
/>
```

`react-native-fast-image` usa SDWebImage (iOS) y Glide (Android) bajo el capot: cache LRU en memoria y disco, decodificacion en background thread, y headers cache.

**Alternativa con Expo:** `expo-image` con `cachePolicy="memory-disk"` es la opcion recomendada en el stack actual porque es compatible con Expo Go y el New Architecture.

---

## Multi-tenant / Multi-pais

### Modelo de datos

Cada restaurante incluye campos de multi-tenancy:

```typescript
interface Restaurant {
  id: string
  name: string
  // ... otros campos
  tenantId: string     // Identificador del tenant
  country: string      // PE, CO, MX, etc.
  currency: string     // PEN, COP, MXN, USD
  timezone: string     // America/Lima, America/Bogota, etc.
}
```

### Parametrizacion del tenant

El tenant se puede determinar por:

| Metodo | Ejemplo | Uso |
|--------|---------|-----|
| Subdominio | `peru.mesa247.com` | Multi-pais con dominios separados |
| Header | `X-Tenant-ID: pe` | API gateway routing |
| Config estatica | Build-time | Apps mobile por region |

### Formateo con Intl

**Moneda:**

```typescript
const COUNTRY_LOCALE_MAP: Record<string, string> = {
  PE: 'es-PE',
  CO: 'es-CO',
  MX: 'es-MX',
  AR: 'es-AR',
  CL: 'es-CL',
  US: 'en-US',
}

const formatCurrency = (amount: number, currency: string, country: string) => {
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

**Fechas con timezone:**

```typescript
const formatTime = (date: Date, timezone: string, country: string) => {
  const locale = COUNTRY_LOCALE_MAP[country] ?? 'es-PE'
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone,
  }).format(date)
}

const getTimezoneOffset = (timezone: string): string => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: timezone,
    timeZoneName: 'shortOffset',
  }).formatToParts(new Date())
  return parts.find((p) => p.type === 'timeZoneName')?.value ?? ''
}

formatTime(new Date(), 'America/Lima', 'PE')   // "14:30"
formatTime(new Date(), 'America/Bogota', 'CO') // "14:30"
getTimezoneOffset('America/Lima')              // "GMT-5"
getTimezoneOffset('America/Mexico_City')       // "GMT-6"
```

### i18n (disenado, no implementado)

Estructura planeada:

```
locales/
├── es-PE/
│   ├── common.json
│   ├── restaurants.json
│   └── filters.json
├── es-CO/
│   └── ...
└── en/
    └── ...
```

Namespaces por feature para cargar solo lo necesario.

---

## Observabilidad

### Modulo `observability/`

Tres interfaces abstractas con implementaciones intercambiables:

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

### Implementaciones

| Entorno | Logger | ErrorReporter | Metrics |
|---------|--------|---------------|---------|
| **Desarrollo** | ConsoleLogger | ConsoleErrorReporter | NoopMetrics |
| **Produccion web** | Sentry breadcrumbs | Sentry | DataDog/NewRelic |
| **Produccion mobile** | Crashlytics logs | Crashlytics | Firebase Performance |

### Error Boundaries

Ubicados en:

- Root de la app (catch-all)
- Cada feature principal
- Componentes con datos externos

```tsx
<ErrorBoundary
  fallback={<ErrorFallback />}
  onError={(error) => errorReporter.captureException(error)}
>
  <RestaurantList />
</ErrorBoundary>
```

Ver [ADR-003](/docs/adr/ADR-003.md) para mas detalle.

---

## Growth / Experimentos A/B

### Sistema de feature flags

Flujo de asignacion:

1. `useExperiment('restaurant_card_layout')` se llama al renderizar
2. Verificar storage (localStorage web / AsyncStorage mobile)
3. Si existe variante guardada: retornarla
4. Si no existe: asignar aleatoriamente, persistir, retornar
5. Trackear `ExperimentExposed` con la variante

```typescript
export function RestaurantCard({ restaurant, index = 0 }: RestaurantCardProps) {
  const variant = useExperiment('restaurant_card_layout')

  if (variant === 'B') {
    return <ExtendedCard restaurant={restaurant} index={index} />
  }
  return <CompactCard restaurant={restaurant} index={index} />
}
```

### Garantias

- **Consistencia:** Una vez asignada, la variante no cambia
- **Persistencia:** Sobrevive cierres de app
- **Sin sesgo:** Asignacion aleatoria 50/50

### Escalar a produccion

El sistema esta disenado para migrar a:

| Plataforma | Beneficio |
|------------|-----------|
| LaunchDarkly | UI para gestionar flags, segmentacion, rollouts graduales |
| Statsig | A/B testing con analisis estadistico integrado |
| GrowthBook | Open source, self-hosted option |

La migracion requiere crear un nuevo provider que implemente `FeatureFlagService`. El codigo consumidor no cambia.

Ver [ADR-003](/docs/adr/ADR-003.md) para mas detalle.

---

## Documentacion

| Documento | Contenido |
|-----------|-----------|
| [ADR-001](/docs/adr/ADR-001.md) | Estructura del proyecto y capas |
| [ADR-002](/docs/adr/ADR-002.md) | Server state + caching + estado global |
| [ADR-003](/docs/adr/ADR-003.md) | Observabilidad + tracking + feature flags |
| [Diagramas](/docs/diagramas.md) | Data flow, tracking, arquitectura, feature flags (Mermaid) |
| [Testing Plan](/docs/testing-plan.md) | Niveles, herramientas, casos criticos |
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
| shadcn/ui | latest | Componentes UI |
| React Router | 7 | Routing |
| TanStack Query | 5 | Server state |
| Jotai | 2.x | UI state |
| React Hook Form | 7.x | Forms |
| Tailwind CSS | 4 | Estilos |

### Mobile

| Tecnologia | Version | Uso |
|------------|---------|-----|
| Expo | SDK 52 | Framework |
| React Native | 0.76+ | UI nativa |
| TypeScript | 5.x | Tipado estatico |
| Expo Router | 4 | Routing |
| TanStack Query | 5 | Server state |
| Jotai | 2.x | UI state |
| React Hook Form | 7.x | Forms |

---

## Licencia

Proyecto con fines demostrativos. No destinado a produccion sin las integraciones reales (API, Sentry, Analytics).
