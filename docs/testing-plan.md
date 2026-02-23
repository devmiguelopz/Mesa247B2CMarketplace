# Plan de Testing - Mesa247

Este documento define la estrategia de testing para el proyecto Mesa247 B2C Marketplace, cubriendo web y mobile.

## Niveles de Testing

### Piramide de Testing

```
        /\
       /  \      E2E (Playwright / Detox)
      /----\     - Flujos criticos de usuario
     /      \    - 5-10 tests por app
    /--------\
   /          \  Integracion (Testing Library)
  /            \ - Features completos
 /--------------\- Hooks + componentes + API
/                \
/------------------\  Unit (Vitest / Jest)
                      - Utilidades, formatters
                      - Hooks aislados
                      - Logica pura
```

| Nivel | Proporcion | Velocidad | Confianza |
|-------|-----------|-----------|-----------|
| Unit | 60% | Rapido (<1s) | Media |
| Integration | 30% | Medio (1-5s) | Alta |
| E2E | 10% | Lento (10-30s) | Muy alta |

---

## Herramientas por Plataforma

### Web

| Herramienta | Uso | Archivo de configuracion |
|-------------|-----|--------------------------|
| **Vitest** | Unit tests | `vitest.config.ts` |
| **Testing Library React** | Integration tests | `@testing-library/react` |
| **MSW** | Mock de API | `src/test/mocks/handlers.ts` |
| **Playwright** | E2E tests | `playwright.config.ts` |
| **axe-core** | Accessibility | `@axe-core/playwright` |

Configuracion Vitest (`web/vitest.config.ts`):

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: ['node_modules/', 'src/test/', '**/*.d.ts'],
      thresholds: {
        lines: 70,
        branches: 60,
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
})
```

### Mobile

| Herramienta | Uso | Archivo de configuracion |
|-------------|-----|--------------------------|
| **Jest** | Unit tests | `jest.config.js` |
| **Testing Library React Native** | Integration tests | `@testing-library/react-native` |
| **MSW** | Mock de API | `mocks/handlers.ts` |
| **Detox** | E2E tests | `.detoxrc.js` |

---

## Casos Criticos a Testear

### 1. Paginacion con useInfiniteQuery

**Archivo a testear:** `web/src/features/restaurants/hooks/useRestaurants.ts`

**Que testear:**
- Al llamar `fetchNextPage()`, los datos se acumulan en `pages[]`
- `hasNextPage` es false cuando `page === totalPages`
- Los datos anteriores se mantienen mientras cargan los nuevos

**Test de integracion:**

```typescript
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { useRestaurants } from '@/features/restaurants/hooks/useRestaurants'
import { createTestQueryClient } from '@/test/utils'

describe('useRestaurants', () => {
  it('acumula paginas con fetchNextPage', async () => {
    const queryClient = createTestQueryClient()
    const wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    const { result } = renderHook(() => useRestaurants({}), { wrapper })

    await waitFor(() => {
      expect(result.current.data?.pages).toHaveLength(1)
    })

    expect(result.current.hasNextPage).toBe(true)

    await result.current.fetchNextPage()

    await waitFor(() => {
      expect(result.current.data?.pages).toHaveLength(2)
    })
  })

  it('hasNextPage es false en ultima pagina', async () => {
    const { result } = renderHook(() => useRestaurants({ pageSize: 50 }), { wrapper })

    await waitFor(() => {
      expect(result.current.hasNextPage).toBe(false)
    })
  })
})
```

### 2. Filtros Combinados

**Archivo a testear:** `web/src/pages/RestaurantListPage.tsx`

**Que testear:**
- Multiples filtros activos se aplican correctamente
- Los filtros se reflejan en la URL (searchParams)
- Limpiar filtros resetea la busqueda
- La query key incluye todos los filtros

**Test de integracion:**

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import RestaurantListPage from '@/pages/RestaurantListPage'
import { Providers } from '@/test/utils'

describe('RestaurantListPage - Filtros', () => {
  it('aplica multiples filtros y actualiza URL', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/restaurants']}>
        <Providers>
          <RestaurantListPage />
        </Providers>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getAllByTestId('restaurant-card')).toHaveLength(10)
    })

    fireEvent.click(screen.getByText('Filtros'))
    fireEvent.click(screen.getByText('Japonesa'))
    fireEvent.click(screen.getByText('Aplicar'))

    await waitFor(() => {
      expect(window.location.search).toContain('category=japanese')
    })
  })

  it('limpiar filtros resetea la busqueda', async () => {
    render(
      <MemoryRouter initialEntries={['/restaurants?category=japanese']}>
        <Providers>
          <RestaurantListPage />
        </Providers>
      </MemoryRouter>
    )

    fireEvent.click(screen.getByText('Limpiar'))

    await waitFor(() => {
      expect(window.location.search).toBe('')
    })
  })
})
```

### 3. Cache y Prefetching

**Archivos a testear:**
- `web/src/features/restaurants/hooks/usePrefetchRestaurant.ts`
- `web/src/lib/query-client.ts`

**Que testear:**
- Los datos se cachean correctamente con `staleTime`
- `prefetchQuery` precarga el detalle en hover
- Back navigation usa datos cacheados

**Test de integracion:**

```typescript
import { renderHook, waitFor } from '@testing-library/react'
import { useQueryClient } from '@tanstack/react-query'
import { usePrefetchRestaurant } from '@/features/restaurants/hooks/usePrefetchRestaurant'
import { restaurantKeys } from '@/lib/query-keys'

describe('usePrefetchRestaurant', () => {
  it('precarga el detalle del restaurante en cache', async () => {
    const { result } = renderHook(() => {
      const prefetch = usePrefetchRestaurant()
      const queryClient = useQueryClient()
      return { prefetch, queryClient }
    }, { wrapper })

    await result.current.prefetch('sushi-sakura')

    await waitFor(() => {
      const cached = result.current.queryClient.getQueryData(
        restaurantKeys.detail('sushi-sakura')
      )
      expect(cached).toBeDefined()
      expect(cached.slug).toBe('sushi-sakura')
    })
  })
})
```

### 4. Feature Flags - Asignacion y Persistencia

**Archivo a testear:** `web/src/experiments/experiment-service.ts`

**Que testear:**
- Primera visita asigna variante aleatoriamente
- Segunda visita usa variante guardada en localStorage
- Se trackea `ExperimentExposed` solo en primera asignacion
- `clearExperiments()` limpia el storage

**Test unitario:**

```typescript
import { getVariant, clearExperiments } from '@/experiments/experiment-service'
import { track } from '@/tracking'

vi.mock('@/tracking', () => ({
  track: vi.fn(),
}))

describe('experiment-service', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('asigna variante aleatoriamente en primera visita', () => {
    const variant = getVariant('restaurant_card_layout')
    expect(['A', 'B']).toContain(variant)
  })

  it('persiste variante para visitas futuras', () => {
    const firstVariant = getVariant('restaurant_card_layout')
    const secondVariant = getVariant('restaurant_card_layout')
    expect(secondVariant).toBe(firstVariant)
  })

  it('trackea ExperimentExposed solo en primera asignacion', () => {
    getVariant('restaurant_card_layout')
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('ExperimentExposed', {
      experiment: 'restaurant_card_layout',
      variant: expect.any(String),
    })

    getVariant('restaurant_card_layout')
    expect(track).toHaveBeenCalledTimes(1)
  })

  it('clearExperiments limpia el storage', () => {
    getVariant('restaurant_card_layout')
    expect(localStorage.getItem('mesa247_experiments')).not.toBeNull()

    clearExperiments()
    expect(localStorage.getItem('mesa247_experiments')).toBeNull()
  })
})
```

### 5. Error Boundaries

**Archivo a testear:** `web/src/observability/error-boundary.tsx`

**Que testear:**
- Error en componente hijo es capturado
- Se muestra UI de fallback
- El error se reporta al ErrorReporter
- El resto de la app sigue funcionando

**Test de integracion:**

```typescript
import { render, screen } from '@testing-library/react'
import { ErrorBoundary } from '@/observability/error-boundary'
import { errorReporter } from '@/observability/error-reporter'

vi.mock('@/observability/error-reporter', () => ({
  errorReporter: {
    captureException: vi.fn(),
  },
}))

const ThrowError = () => {
  throw new Error('Test error')
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('captura error y muestra fallback', () => {
    render(
      <ErrorBoundary fallback={<div>Algo salio mal</div>}>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText('Algo salio mal')).toBeInTheDocument()
    expect(errorReporter.captureException).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ componentStack: expect.any(String) })
    )
  })

  it('renderiza children cuando no hay error', () => {
    render(
      <ErrorBoundary fallback={<div>Algo salio mal</div>}>
        <div>Contenido normal</div>
      </ErrorBoundary>
    )

    expect(screen.getByText('Contenido normal')).toBeInTheDocument()
    expect(screen.queryByText('Algo salio mal')).not.toBeInTheDocument()
  })
})
```

### 6. Fake API - Simulacion de Errores

**Archivo a testear:** `web/src/api/fake-api.ts`

**Que testear:**
- `setForceError(true)` fuerza error en siguiente llamada
- Error 5% aleatorio (dificil de testear, usar mock de Math.random)
- Latencia simulada (usar fake timers)

**Test unitario:**

```typescript
import { fetchRestaurants, setForceError } from '@/api/fake-api'

describe('fake-api', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setForceError(false)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('retorna restaurantes paginados', async () => {
    const promise = fetchRestaurants({ page: 1, pageSize: 10 })
    vi.advanceTimersByTime(600)
    const result = await promise

    expect(result.data).toHaveLength(10)
    expect(result.meta.page).toBe(1)
    expect(result.meta.pageSize).toBe(10)
  })

  it('setForceError fuerza error en siguiente llamada', async () => {
    setForceError(true)
    const promise = fetchRestaurants({ page: 1 })
    vi.advanceTimersByTime(600)

    await expect(promise).rejects.toThrow()
  })

  it('filtra por query q', async () => {
    const promise = fetchRestaurants({ q: 'sushi' })
    vi.advanceTimersByTime(600)
    const result = await promise

    result.data.forEach((restaurant) => {
      expect(
        restaurant.name.toLowerCase().includes('sushi') ||
        restaurant.description.toLowerCase().includes('sushi') ||
        restaurant.tags.some((t) => t.toLowerCase().includes('sushi'))
      ).toBe(true)
    })
  })
})
```

### 7. Debounce Hook

**Archivo a testear:** `web/src/hooks/useDebounce.ts`

**Que testear:**
- Valor se actualiza despues del delay
- Cambios rapidos solo disparan un update
- Cleanup cancela el timer

**Test unitario:**

```typescript
import { renderHook, act } from '@testing-library/react'
import { useDebounce } from '@/hooks/useDebounce'

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('retorna valor inicial inmediatamente', () => {
    const { result } = renderHook(() => useDebounce('initial', 300))
    expect(result.current).toBe('initial')
  })

  it('actualiza valor despues del delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'initial' } }
    )

    rerender({ value: 'updated' })
    expect(result.current).toBe('initial')

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(result.current).toBe('updated')
  })

  it('cambios rapidos solo disparan un update', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'a' } }
    )

    rerender({ value: 'ab' })
    act(() => vi.advanceTimersByTime(100))

    rerender({ value: 'abc' })
    act(() => vi.advanceTimersByTime(100))

    rerender({ value: 'abcd' })
    expect(result.current).toBe('a')

    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('abcd')
  })
})
```

---

### 8. Handlers MSW para Fake API

**Archivos:** `web/src/test/mocks/handlers.ts`, `web/src/test/mocks/restaurants.ts`

**Que cubren:**
- Mock de `fetchRestaurants` con paginacion y filtros
- Mock de `fetchRestaurantBySlug` con restaurante existente y 404
- Mock de `fetchFeaturedRestaurants`
- Simulacion de error controlada

**Datos de prueba** (`web/src/test/mocks/restaurants.ts`):

```typescript
import type { Restaurant } from '@/types/restaurant.types'

export const mockRestaurants: Restaurant[] = [
  {
    id: 'test-001',
    name: 'Sushi Sakura',
    slug: 'sushi-sakura',
    description: 'Sushi japones autentico',
    category: 'japanese',
    tags: ['sushi', 'japones', 'dine-in'],
    priceRange: 3,
    rating: 4.7,
    reviewCount: 342,
    distance: 1.2,
    isOpen: true,
    address: 'Calle Test 123',
    phone: '+51 1 999-9999',
    imageUrl: 'https://example.com/sushi.jpg',
    coverImageUrl: 'https://example.com/sushi-cover.jpg',
    schedule: [
      { day: 'monday', open: '12:00', close: '22:00', isOpen: true },
      { day: 'tuesday', open: '12:00', close: '22:00', isOpen: true },
      { day: 'wednesday', open: '12:00', close: '22:00', isOpen: true },
      { day: 'thursday', open: '12:00', close: '22:00', isOpen: true },
      { day: 'friday', open: '12:00', close: '23:00', isOpen: true },
      { day: 'saturday', open: '12:00', close: '23:00', isOpen: true },
      { day: 'sunday', open: '12:00', close: '20:00', isOpen: true },
    ],
    tenantId: 'mesa247-pe',
    country: 'PE',
    currency: 'PEN',
    timezone: 'America/Lima',
    coordinates: { lat: -12.119, lng: -77.0298 },
    featured: true,
    deliveryTime: 35,
    minimumOrder: 40,
  },
  {
    id: 'test-002',
    name: 'Taqueria El Rey',
    slug: 'taqueria-el-rey',
    description: 'Tacos mexicanos autenticos',
    category: 'mexican',
    tags: ['tacos', 'mexicano', 'delivery'],
    priceRange: 1,
    rating: 4.2,
    reviewCount: 567,
    distance: 3.5,
    isOpen: false,
    address: 'Av. Mexico 456',
    phone: '+52 55 5555-5555',
    imageUrl: 'https://example.com/tacos.jpg',
    coverImageUrl: 'https://example.com/tacos-cover.jpg',
    schedule: [
      { day: 'monday', open: '10:00', close: '22:00', isOpen: true },
      { day: 'tuesday', open: '10:00', close: '22:00', isOpen: true },
      { day: 'wednesday', open: '10:00', close: '22:00', isOpen: true },
      { day: 'thursday', open: '10:00', close: '22:00', isOpen: true },
      { day: 'friday', open: '10:00', close: '23:00', isOpen: true },
      { day: 'saturday', open: '10:00', close: '23:00', isOpen: true },
      { day: 'sunday', open: '00:00', close: '00:00', isOpen: false },
    ],
    tenantId: 'mesa247-mx',
    country: 'MX',
    currency: 'MXN',
    timezone: 'America/Mexico_City',
    coordinates: { lat: 19.4326, lng: -99.1332 },
    featured: false,
    deliveryTime: 25,
    minimumOrder: 150,
  },
]
```

**Handlers MSW** (`web/src/test/mocks/handlers.ts`):

```typescript
import { http, HttpResponse, delay } from 'msw'
import { mockRestaurants } from './restaurants'
import type { PaginatedResponse, Restaurant } from '@/api/types'

let shouldError = false
export const setMockError = (value: boolean) => { shouldError = value }

export const handlers = [
  http.get('/api/restaurants', async ({ request }) => {
    await delay(50)

    if (shouldError) {
      shouldError = false
      return HttpResponse.json(
        { message: 'Internal Server Error' },
        { status: 500 }
      )
    }

    const url = new URL(request.url)
    const q = url.searchParams.get('q') ?? ''
    const page = Number(url.searchParams.get('page') ?? '1')
    const pageSize = Number(url.searchParams.get('pageSize') ?? '12')
    const category = url.searchParams.get('category')
    const isOpen = url.searchParams.get('isOpen')

    let filtered = [...mockRestaurants]

    if (q) {
      const lower = q.toLowerCase()
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(lower) ||
          r.tags.some((t) => t.toLowerCase().includes(lower))
      )
    }

    if (category) {
      filtered = filtered.filter((r) => r.category === category)
    }

    if (isOpen === 'true') {
      filtered = filtered.filter((r) => r.isOpen)
    }

    const total = filtered.length
    const start = (page - 1) * pageSize
    const data = filtered.slice(start, start + pageSize)

    const response: PaginatedResponse<Restaurant> = {
      data,
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    }

    return HttpResponse.json(response)
  }),

  http.get('/api/restaurants/:slug', async ({ params }) => {
    await delay(50)
    const { slug } = params
    const restaurant = mockRestaurants.find((r) => r.slug === slug)

    if (!restaurant) {
      return HttpResponse.json(
        { message: 'Restaurant not found' },
        { status: 404 }
      )
    }

    return HttpResponse.json(restaurant)
  }),

  http.get('/api/restaurants/featured', async () => {
    await delay(50)
    const featured = mockRestaurants.filter((r) => r.featured)
    return HttpResponse.json({ data: featured })
  }),
]
```

**Setup MSW** (`web/src/test/setup.ts`):

```typescript
import '@testing-library/jest-dom/vitest'
import { beforeAll, afterEach, afterAll } from 'vitest'
import { setupServer } from 'msw/node'
import { handlers } from './mocks/handlers'

export const server = setupServer(...handlers)

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
```

---

## Estructura de Tests

```
web/src/
├── test/
│   ├── setup.ts               # Setup global (MSW, providers)
│   ├── utils.tsx              # Helpers (createTestQueryClient, Providers)
│   └── mocks/
│       ├── handlers.ts        # MSW handlers
│       └── restaurants.ts     # Datos de prueba
├── api/
│   └── __tests__/
│       └── fake-api.test.ts
├── features/
│   └── restaurants/
│       └── __tests__/
│           ├── useRestaurants.test.ts
│           ├── useRestaurantDetail.test.ts
│           └── RestaurantCard.test.tsx
├── experiments/
│   └── __tests__/
│       └── experiment-service.test.ts
├── hooks/
│   └── __tests__/
│       └── useDebounce.test.ts
├── observability/
│   └── __tests__/
│       └── error-boundary.test.tsx
└── e2e/
    ├── restaurant-search.spec.ts
    └── restaurant-detail.spec.ts

mobile/
├── __tests__/
│   ├── setup.ts
│   └── utils.tsx
├── hooks/
│   └── __tests__/
│       ├── useRestaurants.test.ts
│       └── useDebounce.test.ts
├── components/
│   └── __tests__/
│       └── RestaurantCard.test.tsx
└── e2e/
    └── app.test.ts
```

---

## Integracion con CI

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test-web:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: web
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: web/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npm run typecheck

      - name: Lint
        run: npm run lint

      - name: Unit + Integration tests
        run: npm run test -- --coverage

      - name: E2E tests
        run: npx playwright test

      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          files: coverage/lcov.info
          flags: web

  test-mobile:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: mobile
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: mobile/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npm run typecheck

      - name: Lint
        run: npm run lint

      - name: Unit + Integration tests
        run: npm test -- --coverage
```

---

## Uso de IA en Testing

### Que pedir a la IA

| Tarea | Cuando usar IA | Ejemplo de prompt |
|-------|----------------|-------------------|
| **Generar casos de prueba** | Para hooks y componentes bien definidos | "Genera tests para `useRestaurants` hook que cubran loading, error, success y paginacion con `fetchNextPage`" |
| **Crear mocks y fixtures** | Datos de prueba extensos | "Crea 20 restaurantes de prueba variados para probar filtros de categoria, precio y rating" |
| **Escribir tests de regresion** | Bugs reportados | "Escribe un test que verifique que el filtro de categoria persiste en URL despues de refresh" |
| **Generar tests de accesibilidad** | Componentes UI | "Genera tests axe-core para RestaurantCard con variantes A y B" |
| **MSW handlers** | Mocks de API | "Crea handlers MSW para `/api/restaurants` con paginacion y filtros" |

### Que NO delegar a la IA

| Decision | Por que es humana |
|----------|-------------------|
| **Que testear** | Requiere conocimiento del negocio y experiencia de usuario |
| **Prioridad de tests** | Depende de criticidad y riesgo de regresion |
| **Validacion de behavior critico** | El humano debe entender cada assertion, no solo copiar |
| **Umbrales de coverage** | Depende del contexto: 70% puede ser suficiente o insuficiente |
| **Trade-offs velocidad vs confianza** | Cuanto E2E vs unit depende del pipeline CI |

### Como validar tests generados por IA

1. **Leer el test linea por linea** - Entender que hace cada assertion
2. **Verificar que testea behavior, no implementacion** - No testear detalles internos como nombres de clases
3. **Romper el test intencionalmente** - Cambiar codigo y ver si falla correctamente
4. **Revisar edge cases** - La IA puede omitir casos limite (strings vacios, arrays vacios, errores)
5. **Cuestionar los mocks** - Mocks muy amplios pueden esconder bugs reales

### Checklist de validacion

```markdown
## Test: [nombre del test]

- [ ] El test verifica behavior observable, no implementacion interna
- [ ] El test usa data-testid para queries robustas (no clases CSS)
- [ ] El test espera estados async con waitFor
- [ ] El test limpia estado global en beforeEach/afterEach
- [ ] El test cubre el happy path
- [ ] El test cubre al menos un edge case (error, empty, null)
- [ ] El test es determinista (no depende de Math.random sin mock)
- [ ] El test falla cuando rompo el codigo intencionalmente
```

---

## Metricas de Calidad

| Metrica | Objetivo | Herramienta | Archivo de config |
|---------|----------|-------------|-------------------|
| Coverage de lineas | > 70% | Vitest/Jest | `vitest.config.ts` |
| Coverage de branches | > 60% | Vitest/Jest | `vitest.config.ts` |
| Tests flaky | < 2% | CI monitoring | GitHub Actions |
| Tiempo de CI | < 5 min | GitHub Actions | `.github/workflows/ci.yml` |
| Bugs de regresion/mes | < 2 | Tracking manual | N/A |

---

## Proximos Pasos (pendientes de implementacion)

1. [ ] Instalar Vitest y configurar `vitest.config.ts`
2. [ ] Instalar Testing Library y crear `src/test/setup.ts`
3. [ ] Configurar MSW con handlers para Fake API
4. [ ] Escribir tests para `useRestaurants`, `useRestaurantDetail`
5. [ ] Escribir tests para `experiment-service.ts`
6. [ ] Escribir tests para `useDebounce`
7. [ ] Escribir tests para `ErrorBoundary`
8. [ ] Instalar Playwright y configurar `playwright.config.ts`
9. [ ] Escribir 3 E2E tests: busqueda, filtros, detalle
10. [ ] Configurar Jest para mobile
11. [ ] Portar tests de hooks de web a mobile
12. [ ] Configurar GitHub Actions CI
