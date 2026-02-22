# Diagramas de Arquitectura - Mesa247

Este documento contiene los diagramas de arquitectura del proyecto Mesa247 B2C Marketplace en formato Mermaid.

## 1. Data Flow: Componente UI a Fake API

Este diagrama muestra el flujo completo de datos desde un componente de UI hasta la Fake API y de regreso, pasando por TanStack Query.

```mermaid
flowchart TB
    subgraph UI["Componente UI"]
        RC[RestaurantCard]
        RL[RestaurantList]
    end

    subgraph Hooks["Custom Hooks"]
        UR[useRestaurants]
        URD[useRestaurantDetail]
    end

    subgraph TQ["TanStack Query"]
        UQ[useQuery]
        QC[Query Cache]
        QK["Query Keys Factory<br/>restaurantKeys.list(params)"]
    end

    subgraph API["Fake API Layer"]
        FA[fakeApi.getRestaurants]
        LS["Latency Simulation<br/>(200-600ms)"]
        ES["Error Simulation<br/>(5% probability)"]
        JSON[(restaurants.json)]
    end

    RL --> UR
    UR --> UQ
    UQ --> QK
    QK --> QC

    QC -->|cache miss| FA
    FA --> LS
    LS --> ES
    ES --> JSON
    JSON --> ES
    ES -->|response/error| LS
    LS --> FA
    FA --> QC
    QC -->|cache hit| UQ

    UQ -->|data/isLoading/error| UR
    UR --> RL
    RL --> RC

    style QC fill:#e1f5fe
    style JSON fill:#fff3e0
```

### Flujo detallado

1. **RestaurantList** llama al hook `useRestaurants(params)`
2. El hook usa `useQuery` con una key factory: `restaurantKeys.list(params)`
3. TanStack Query verifica el cache:
   - **Cache hit + fresh:** Retorna datos inmediatamente
   - **Cache hit + stale:** Retorna datos y refetcha en background
   - **Cache miss:** Ejecuta queryFn
4. La queryFn llama a `fakeApi.getRestaurants(params)`
5. Fake API simula latencia (200-600ms) y errores (5%)
6. La respuesta se guarda en cache y se retorna al componente
7. El componente re-renderiza con los nuevos datos

---

## 2. Tracking / Telemetry Pipeline

Este diagrama muestra como los eventos de usuario fluyen a traves de la capa de analytics hasta los providers concretos.

```mermaid
flowchart LR
    subgraph UserActions["Acciones de Usuario"]
        SA[Buscar restaurante]
        FA[Aplicar filtro]
        VR[Ver detalle]
        EX[Ver variante A/B]
    end

    subgraph Facade["Analytics Facade"]
        T["track(event, payload)"]
        I["identify(userId)"]
        S["screen(name)"]
    end

    subgraph Interface["AnalyticsProvider Interface"]
        AP["{ track, identify, screen }"]
    end

    subgraph Providers["Providers Concretos"]
        CP["ConsoleProvider<br/>(desarrollo)"]
        SP["SegmentProvider<br/>(produccion)"]
        AMP["AmplitudeProvider<br/>(alternativa)"]
        MP["MixpanelProvider<br/>(alternativa)"]
    end

    subgraph Events["Eventos Definidos"]
        E1["SearchPerformed<br/>{query, resultsCount}"]
        E2["FilterApplied<br/>{filterType, value}"]
        E3["RestaurantViewed<br/>{restaurantId, name}"]
        E4["ExperimentExposed<br/>{experimentId, variant}"]
    end

    SA --> T
    FA --> T
    VR --> T
    EX --> T

    T --> AP
    I --> AP
    S --> AP

    AP --> CP
    AP -.-> SP
    AP -.-> AMP
    AP -.-> MP

    E1 -.-> T
    E2 -.-> T
    E3 -.-> T
    E4 -.-> T

    style CP fill:#c8e6c9
    style SP fill:#e0e0e0
    style AMP fill:#e0e0e0
    style MP fill:#e0e0e0
```

### Componentes

| Componente | Responsabilidad |
|------------|-----------------|
| **Analytics Facade** | API publica que usan los features. Siempre la misma independiente del provider. |
| **AnalyticsProvider Interface** | Contrato que deben implementar todos los providers. |
| **ConsoleProvider** | Implementacion de desarrollo: `console.log` de eventos. |
| **SegmentProvider** | Implementacion de produccion: envia a Segment.io. |

---

## 3. Arquitectura de Capas - Web y Mobile

Este diagrama muestra la estructura de capas de ambas aplicaciones y sus responsabilidades.

```mermaid
flowchart TB
    subgraph Web["Web (Vite + React)"]
        direction TB
        WP["pages/<br/>Rutas y composicion"]
        WF["features/<br/>Logica de negocio + UI"]
        WC["components/<br/>UI reutilizable"]
        WH["hooks/<br/>Hooks compartidos"]
        WL["lib/<br/>Utilidades"]
        WA["api/<br/>Fake API"]
        WT["tracking/<br/>Analytics"]
        WE["experiments/<br/>Feature flags"]
        WO["observability/<br/>Logger, metrics"]
    end

    subgraph Mobile["Mobile (Expo + RN)"]
        direction TB
        MP["app/<br/>Rutas (file-based)"]
        MF["features/<br/>Logica de negocio + UI"]
        MC["components/<br/>UI nativa"]
        MH["hooks/<br/>Hooks compartidos"]
        ML["lib/<br/>Utilidades"]
        MA["api/<br/>Fake API"]
        MT["tracking/<br/>Analytics"]
        ME["experiments/<br/>Feature flags"]
        MO["observability/<br/>Logger, metrics"]
    end

    WP --> WF
    WF --> WC
    WF --> WH
    WF --> WA
    WF --> WT
    WF --> WE
    WH --> WL
    WF --> WO

    MP --> MF
    MF --> MC
    MF --> MH
    MF --> MA
    MF --> MT
    MF --> ME
    MH --> ML
    MF --> MO

    style WP fill:#bbdefb
    style MP fill:#bbdefb
    style WA fill:#fff3e0
    style MA fill:#fff3e0
    style WT fill:#e1bee7
    style MT fill:#e1bee7
```

### Capas y responsabilidades

| Capa | Responsabilidad | Dependencias |
|------|-----------------|--------------|
| **pages/app** | Rutas, composicion de features | features |
| **features** | Logica de dominio + UI especifica | components, hooks, api, tracking, experiments |
| **components** | UI generica reutilizable | lib |
| **hooks** | Logica compartida entre features | lib, api |
| **lib** | Utilidades puras (formatters, validators) | ninguna |
| **api** | Acceso a datos (Fake API hoy, real manana) | types |
| **tracking** | Analytics facade con providers | ninguna |
| **experiments** | Feature flags y A/B testing | tracking (para exposures) |
| **observability** | Logging, metricas, error reporting | ninguna |

---

## 4. Feature Flags Flow

Este diagrama muestra el flujo de asignacion y persistencia de variantes para experimentos A/B.

```mermaid
stateDiagram-v2
    [*] --> CheckStorage: getVariant(experimentId)

    CheckStorage --> StorageHit: Existe variante guardada
    CheckStorage --> StorageMiss: No existe variante

    StorageHit --> ReturnVariant: Leer variante de storage

    StorageMiss --> RandomAssign: Asignar variante aleatoria
    RandomAssign --> PersistVariant: Guardar en storage
    PersistVariant --> ReturnVariant

    ReturnVariant --> TrackExposure: track('ExperimentExposed')
    TrackExposure --> RenderVariant: Renderizar UI

    RenderVariant --> [*]

    note right of CheckStorage
        Web: localStorage
        Mobile: AsyncStorage
    end note

    note right of RandomAssign
        Math.random() < 0.5
        ? 'compact' : 'detailed'
    end note

    note right of TrackExposure
        {experimentId, variant}
    end note
```

### Secuencia detallada

```mermaid
sequenceDiagram
    participant C as Componente
    participant FF as FeatureFlagService
    participant S as Storage
    participant A as Analytics

    C->>FF: getVariant('restaurant_card_layout')
    FF->>S: get('exp_restaurant_card_layout')

    alt Variante existe
        S-->>FF: 'compact'
        FF->>A: track('ExperimentExposed', {variant: 'compact'})
        FF-->>C: 'compact'
    else Variante no existe
        S-->>FF: null
        FF->>FF: randomAssign(['compact', 'detailed'])
        FF->>S: set('exp_restaurant_card_layout', 'detailed')
        FF->>A: track('ExperimentExposed', {variant: 'detailed'})
        FF-->>C: 'detailed'
    end

    C->>C: renderizar variante
```

### Uso en codigo

```typescript
const variant = featureFlags.getVariant('restaurant_card_layout')

if (variant === 'compact') {
  return <RestaurantCardCompact restaurant={restaurant} />
} else {
  return <RestaurantCardDetailed restaurant={restaurant} />
}
```

### Garantias del sistema

| Garantia | Como se logra |
|----------|---------------|
| **Consistencia** | Una vez asignada, la variante se guarda y nunca cambia |
| **Persistencia** | localStorage (web) / AsyncStorage (mobile) sobreviven cierres de app |
| **Tracking** | Cada exposicion se trackea para analisis posterior |
| **Sin sesgo** | Asignacion aleatoria 50/50 (configurable por experimento) |

---

## 5. Diagrama de Secuencia: Busqueda con Debounce

```mermaid
sequenceDiagram
    participant U as Usuario
    participant SB as SearchBar
    participant D as useDebounce
    participant UR as useRestaurants
    participant TQ as TanStack Query
    participant API as Fake API

    U->>SB: Escribe "sus"
    SB->>D: setQuery("sus")
    Note over D: Timer 300ms
    U->>SB: Escribe "sush"
    SB->>D: setQuery("sush")
    Note over D: Reset timer
    U->>SB: Escribe "sushi"
    SB->>D: setQuery("sushi")
    Note over D: Timer 300ms

    D-->>SB: debouncedQuery = "sushi"
    SB->>UR: useRestaurants({q: "sushi"})
    UR->>TQ: useQuery(restaurantKeys.list({q: "sushi"}))
    TQ->>API: getRestaurants({q: "sushi"})
    Note over API: Latencia 200-600ms
    API-->>TQ: {data: [...], meta: {...}}
    TQ-->>UR: {data, isLoading: false}
    UR-->>SB: restaurants[]
    SB->>U: Renderiza resultados
```

---

## Navegacion rapida

| Diagrama | Descripcion |
|----------|-------------|
| [Data Flow](#1-data-flow-componente-ui-a-fake-api) | Flujo de datos UI a API |
| [Tracking](#2-tracking--telemetry-pipeline) | Pipeline de analytics |
| [Arquitectura](#3-arquitectura-de-capas---web-y-mobile) | Capas del proyecto |
| [Feature Flags](#4-feature-flags-flow) | Experimentos A/B |
| [Busqueda](#5-diagrama-de-secuencia-busqueda-con-debounce) | Debounce en accion |
