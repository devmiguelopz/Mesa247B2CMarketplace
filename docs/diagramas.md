# Diagramas de Arquitectura - Mesa247

Este documento contiene los diagramas de arquitectura del proyecto Mesa247 B2C Marketplace en formato Mermaid.

## 1. Data Flow: useInfiniteQuery a Fake API (Web)

Este diagrama muestra el flujo completo de datos desde la UI hasta la Fake API, pasando por TanStack Query v5 con `useInfiniteQuery`.

```mermaid
flowchart TB
    subgraph UI["Componentes UI"]
        RLP[RestaurantListPage]
        RC[RestaurantCard]
        SK[RestaurantCardSkeleton]
    end

    subgraph Hooks["Custom Hooks"]
        UR["useRestaurants()"]
        UIQ["useInfiniteQuery"]
    end

    subgraph TQ["TanStack Query v5"]
        QK["restaurantKeys.list(params)"]
        QC[(Query Cache)]
        FNP["fetchNextPage()"]
    end

    subgraph API["Fake API Layer"]
        FA["fetchRestaurants(params)"]
        LS["Latencia: 200-600ms"]
        ES["Error: 5% prob"]
        JSON[(restaurants.json)]
    end

    RLP --> UR
    UR --> UIQ
    UIQ --> QK
    QK --> QC

    QC -->|cache miss| FA
    FA --> LS
    LS --> ES
    ES --> JSON
    JSON --> ES
    ES --> LS
    LS --> FA
    FA -->|PaginatedResponse| QC
    QC -->|cache hit| UIQ

    UIQ -->|data, isLoading, fetchNextPage| UR
    UR --> RLP
    RLP -->|isLoading| SK
    RLP -->|data| RC

    RLP -->|onEndReached| FNP
    FNP -->|pageParam + 1| FA

    style QC fill:#e1f5fe
    style JSON fill:#fff3e0
    style FNP fill:#c8e6c9
```

### Flujo detallado

1. `RestaurantListPage` llama al hook `useRestaurants(params)`
2. El hook usa `useInfiniteQuery` con key factory: `restaurantKeys.list(params)`
3. TanStack Query verifica el cache:
   - **Cache hit + fresh:** Retorna datos inmediatamente
   - **Cache hit + stale:** Retorna datos y refetcha en background
   - **Cache miss:** Ejecuta queryFn
4. La queryFn llama a `fetchRestaurants({ ...params, page: pageParam })`
5. Fake API simula latencia (200-600ms) y errores (5%)
6. La respuesta (`PaginatedResponse<Restaurant>`) se guarda en cache
7. Cuando el usuario hace scroll, `fetchNextPage()` carga la siguiente pagina
8. Todas las paginas se acumulan en `data.pages[]`

---

## 2. Tracking Pipeline con Eventos Reales

Este diagrama muestra el flujo de eventos de analytics desde las acciones del usuario hasta el provider concreto.

```mermaid
flowchart LR
    subgraph Actions["Acciones de Usuario"]
        A1[Buscar restaurante]
        A2[Aplicar filtro]
        A3[Cambiar sort]
        A4[Click en card]
        A5[Ver detalle]
        A6[Cargar mas]
    end

    subgraph Events["Eventos Tipados"]
        E1["SearchPerformed\n{query, resultsCount}"]
        E2["FilterApplied\n{filterType, filterValue}"]
        E3["SortChanged\n{sort}"]
        E4["RestaurantCardClicked\n{restaurantId, name}"]
        E5["RestaurantViewed\n{restaurantId, name, slug}"]
        E6["LoadMoreClicked\n{page}"]
        E7["ExperimentExposed\n{experiment, variant}"]
    end

    subgraph Facade["Analytics Facade"]
        T["track(eventName, payload)"]
        I["identify(userId)"]
        S["screen(screenName)"]
    end

    subgraph Provider["AnalyticsProvider"]
        CP["ConsoleProvider\nconsole.log()"]
        SP["SegmentProvider\nanalytics.track()"]
    end

    A1 --> E1
    A2 --> E2
    A3 --> E3
    A4 --> E4
    A5 --> E5
    A6 --> E6

    E1 --> T
    E2 --> T
    E3 --> T
    E4 --> T
    E5 --> T
    E6 --> T
    E7 --> T

    T --> CP
    T -.->|produccion| SP

    style CP fill:#c8e6c9
    style SP fill:#e0e0e0
```

### Eventos implementados

| Evento | Payload | Ubicacion |
|--------|---------|-----------|
| `SearchPerformed` | `{ query, resultsCount }` | `useRestaurants` (mobile), `RestaurantListPage` (web) |
| `FilterApplied` | `{ filterType, filterValue }` | `FiltersSheet`, `FilterSheet` |
| `SortChanged` | `{ sort }` | `SortSelector`, `SortPicker` |
| `RestaurantCardClicked` | `{ restaurantId, restaurantName }` | `RestaurantCard` |
| `RestaurantViewed` | `{ restaurantId, restaurantName, slug }` | `useRestaurantDetail` |
| `LoadMoreClicked` | `{ page }` | `RestaurantListPage` |
| `ExperimentExposed` | `{ experiment, variant }` | `getVariant()` |
| `AppOpened` | `{ timestamp }` | `_layout.tsx` (mobile) |
| `PageChanged` | `{ action: 'load_more' }` | `HomeScreen` (mobile) |

---

## 3. Feature Flags / A/B Testing Flow

Este diagrama muestra el flujo de asignacion y persistencia de variantes para el experimento `restaurant_card_layout`.

```mermaid
stateDiagram-v2
    [*] --> CheckStorage: getVariant(experimentId)

    CheckStorage --> StorageHit: Variante guardada
    CheckStorage --> StorageMiss: No existe

    StorageHit --> ReturnVariant: Leer de storage

    StorageMiss --> RandomAssign: Math.random() < 0.5
    RandomAssign --> VariantA: true
    RandomAssign --> VariantB: false
    VariantA --> Persist: variant = A
    VariantB --> Persist: variant = B
    Persist --> TrackExposure: track ExperimentExposed
    TrackExposure --> ReturnVariant

    ReturnVariant --> RenderCard: Renderizar UI

    RenderCard --> CardCompact: variant A (112px)
    RenderCard --> CardExpanded: variant B (300px)

    CardCompact --> [*]
    CardExpanded --> [*]

    note right of CheckStorage
        Web: localStorage
        Mobile: AsyncStorage
    end note

    note right of TrackExposure
        Solo en primera asignacion
    end note
```

### Secuencia detallada

```mermaid
sequenceDiagram
    participant C as RestaurantCard
    participant FF as experiment-service
    participant S as Storage
    participant A as Analytics

    C->>FF: getVariant('restaurant_card_layout')
    FF->>S: get('mesa247_experiments')

    alt Variante existe
        S-->>FF: {variant: 'A', assignedAt: ...}
        FF-->>C: 'A'
    else Primera visita
        S-->>FF: null
        FF->>FF: Math.random() < 0.5 ? 'A' : 'B'
        FF->>S: set('mesa247_experiments', {variant, timestamp})
        FF->>A: track('ExperimentExposed', {experiment, variant})
        FF-->>C: 'A' o 'B'
    end

    C->>C: Renderizar variante A (112px) o B (300px)
```

### Garantias del sistema

| Garantia | Como se logra |
|----------|---------------|
| **Consistencia** | Una vez asignada, la variante se guarda y nunca cambia |
| **Persistencia** | localStorage (web) / AsyncStorage (mobile) sobreviven cierres |
| **Tracking** | Cada exposicion se trackea para analisis posterior |
| **Sin sesgo** | Asignacion aleatoria 50/50 |

---

## 4. Arquitectura de Capas - Web y Mobile

Este diagrama muestra la estructura de capas de ambas aplicaciones y sus dependencias.

```mermaid
flowchart TB
    subgraph Web["Web (Vite + React 19)"]
        direction TB
        WP["pages/\nRestaurantListPage\nRestaurantDetailPage\nNotFoundPage"]
        WF["features/\nrestaurants/ search/ filters/"]
        WC["components/\nshadcn/ui (13+) + EmptyState + ErrorState"]
        WH["hooks/\nuseDebounce\nuseTrackEvent\nuseTrackScreenView"]
        WL["lib/\nquery-keys query-client atoms utils"]
        WA["api/\nfake-api.ts (4 funciones)"]
        WT["tracking/\nanalytics facade + ConsoleProvider"]
        WE["experiments/\ngetVariant() + useExperiment"]
        WO["observability/\nlogger metrics error-reporter error-boundary"]
    end

    subgraph Mobile["Mobile (Expo SDK 52 + RN)"]
        direction TB
        MA["app/\n_layout (tabs) restaurant/[id]"]
        MC["components/\nRestaurantCard FilterSheet SortPicker SearchBar"]
        MH["hooks/\nuseRestaurants useRestaurantDetail useFilters useDebounce"]
        ML["lib/\nquery-client query-keys format"]
        MAI["api/\nfake-api.ts"]
        MT["tracking/\nanalytics + ConsoleProvider"]
        ME["experiments/\ninitExperiments getVariant atoms"]
        MO["observability/\nConsoleLogger ConsoleMetrics ConsoleErrorReporter"]
    end

    WP --> WF
    WF --> WC
    WF --> WH
    WF --> WA
    WF --> WT
    WF --> WE
    WH --> WL
    WF --> WO

    MA --> MC
    MC --> MH
    MH --> MAI
    MH --> MT
    MH --> ME
    MH --> ML
    MA --> MO

    style WP fill:#bbdefb
    style MA fill:#bbdefb
    style WA fill:#fff3e0
    style MAI fill:#fff3e0
    style WT fill:#e1bee7
    style MT fill:#e1bee7
    style WE fill:#c8e6c9
    style ME fill:#c8e6c9
```

### Capas y responsabilidades

| Capa | Web | Mobile | Responsabilidad |
|------|-----|--------|-----------------|
| **Rutas** | `pages/` | `app/` | Composicion de features, navigation |
| **Features** | `features/` | `components/` + `hooks/` | Logica de negocio + UI especifica |
| **UI** | `components/ui/` shadcn | `components/` nativo | UI reutilizable |
| **Hooks** | `hooks/` | `hooks/` | Logica compartida |
| **Lib** | `lib/` | `lib/` | Utilidades puras |
| **API** | `api/` | `api/` | Acceso a datos |
| **Tracking** | `tracking/` | `tracking/` | Analytics facade |
| **Experiments** | `experiments/` | `experiments/` | Feature flags A/B |
| **Observability** | `observability/` | `observability/` | Logging, errors |

---

## 5. Busqueda con Debounce

Este diagrama muestra el flujo de busqueda con debounce de 400ms en mobile (similar en web con 300ms).

```mermaid
sequenceDiagram
    participant U as Usuario
    participant SB as SearchBar
    participant DB as useDebounce(400ms)
    participant UR as useRestaurants
    participant QC as QueryClient
    participant API as Fake API

    U->>SB: Escribe "sush"
    SB->>DB: setQuery("sush")
    Note over DB: Espera 400ms...
    U->>SB: Escribe "sushi"
    SB->>DB: setQuery("sushi")
    Note over DB: Reinicia timer
    Note over DB: 400ms sin cambios

    DB->>UR: debouncedQuery = "sushi"
    UR->>QC: queryKey: ['restaurants', 'list', {q: 'sushi'}]

    alt Cache hit
        QC-->>UR: Datos cacheados
    else Cache miss
        QC->>API: fetchRestaurants({q: 'sushi'})
        Note over API: 200-600ms latencia
        API-->>QC: PaginatedResponse<Restaurant>
        QC-->>UR: Datos frescos
    end

    UR-->>SB: restaurants, totalCount
    SB->>SB: Renderizar resultados

    UR->>UR: track('SearchPerformed', {query, resultsCount})
```

### Implementacion del debounce

```typescript
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
```

### Flujo en SearchBar (mobile)

```mermaid
flowchart LR
    subgraph Input["TextInput"]
        TI["onChangeText"]
    end

    subgraph Hook["useDebounce"]
        SQ["searchQuery"]
        DQ["debouncedQuery"]
        TM["setTimeout 400ms"]
    end

    subgraph Query["useRestaurants"]
        QK["queryKey con q"]
        FN["fetchRestaurants"]
    end

    subgraph UI["Resultados"]
        FL["FlashList"]
        ES["EmptyState"]
    end

    TI --> SQ
    SQ --> TM
    TM --> DQ
    DQ --> QK
    QK --> FN
    FN --> FL
    FN --> ES

    style TM fill:#fff3e0
    style DQ fill:#c8e6c9
```

---

## 6. Estructura de Routing - Web y Mobile

Este diagrama muestra la estructura de rutas de ambas aplicaciones y como se mapean a las pantallas.

```mermaid
flowchart TB
    subgraph WebRouting["Web — React Router v7"]
        direction TB
        WR["BrowserRouter"]
        WR --> WRL["/ → RestaurantListPage"]
        WR --> WRD["/restaurant/:slug → RestaurantDetailPage"]
        WR --> WRN["* → NotFoundPage"]
    end

    subgraph MobileRouting["Mobile — Expo Router v4 (file-based)"]
        direction TB
        MR["app/_layout.tsx\nSafeAreaProvider + QueryProvider\n+ JotaiProvider + ErrorBoundary"]
        MR --> MT["app/(tabs)/_layout.tsx\nBottom Tabs"]
        MT --> MTI["(tabs)/index.tsx\nHomeScreen — FlashList"]
        MT --> MTS["(tabs)/search.tsx\nSearchScreen — Debounce"]
        MR --> MRD["app/restaurant/[id].tsx\nDetailScreen — expo-image"]
    end

    style WRL fill:#bbdefb
    style WRD fill:#bbdefb
    style WRN fill:#ffcdd2
    style MTI fill:#c8e6c9
    style MTS fill:#c8e6c9
    style MRD fill:#c8e6c9
```

### Comparativa de routing

| Aspecto | Web (React Router v7) | Mobile (Expo Router v4) |
|---------|----------------------|------------------------|
| Tipo | Declarativo con JSX | File-based (convencion de carpetas) |
| Params | `:slug` via `useParams()` | `[id]` via `useLocalSearchParams()` |
| Navigation | `<Link to>`, `useNavigate()` | `<Link href>`, `router.push()` |
| Tabs | No aplica | `(tabs)/` con `_layout.tsx` |
| Modals | `<Sheet>` de shadcn/ui | Modal nativo con `presentation: 'modal'` |
| Not Found | Catch-all `*` route | `+not-found.tsx` |
| URL State | `useSearchParams()` | `useLocalSearchParams()` |

---

## Navegacion rapida

| Diagrama | Descripcion |
|----------|-------------|
| [Data Flow](#1-data-flow-useinfinitequery-a-fake-api-web) | Flujo de datos con useInfiniteQuery y cache |
| [Tracking](#2-tracking-pipeline-con-eventos-reales) | Pipeline de analytics con eventos tipados |
| [Feature Flags](#3-feature-flags--ab-testing-flow) | Experimentos A/B con persistencia local |
| [Arquitectura](#4-arquitectura-de-capas---web-y-mobile) | Capas del proyecto web y mobile |
| [Busqueda](#5-busqueda-con-debounce) | Flujo de busqueda con debounce 400ms |
| [Routing](#6-estructura-de-routing---web-y-mobile) | Estructura de rutas web y mobile |
