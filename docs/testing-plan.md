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

| Herramienta | Uso | Justificacion |
|-------------|-----|---------------|
| **Vitest** | Unit tests | Compatible con Vite, ES modules nativos, API similar a Jest |
| **Testing Library React** | Integration tests | Testing de comportamiento, no de implementacion |
| **MSW** | Mock de API | Intercepta fetch, permite testear sin backend |
| **Playwright** | E2E tests | Cross-browser, auto-wait, snapshots visuales |
| **axe-core** | Accessibility | Auditorias automatizadas WCAG |

Configuracion Vitest:

```typescript
export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['node_modules/', 'src/test/'],
    },
  },
})
```

### Mobile

| Herramienta | Uso | Justificacion |
|-------------|-----|---------------|
| **Jest** | Unit tests | Incluido con Expo, bien integrado |
| **Testing Library React Native** | Integration tests | API consistente con web |
| **MSW** | Mock de API | Funciona con React Native |
| **Detox** | E2E tests | Testing nativo real en simuladores |

---

## Casos Criticos a Testear

### 1. Paginacion con keepPreviousData

**Que testear:**
- Al cambiar de pagina, los datos anteriores se muestran mientras cargan los nuevos
- No hay flash de loading spinner entre paginas
- La paginacion funciona con filtros activos

**Test de integracion:**

```typescript
describe('Paginacion', () => {
  it('mantiene datos anteriores mientras carga la siguiente pagina', async () => {
    render(<RestaurantList />)

    await waitFor(() => {
      expect(screen.getAllByTestId('restaurant-card')).toHaveLength(10)
    })

    const firstRestaurant = screen.getByText('Restaurante 1')
    expect(firstRestaurant).toBeInTheDocument()

    fireEvent.click(screen.getByText('Siguiente'))

    expect(firstRestaurant).toBeInTheDocument()
    expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Restaurante 11')).toBeInTheDocument()
    })
  })
})
```

### 2. Filtros Combinados

**Que testear:**
- Multiples filtros activos se aplican correctamente
- Los filtros se reflejan en la URL
- Limpiar filtros resetea la busqueda
- La query key incluye todos los filtros

**Test de integracion:**

```typescript
describe('Filtros', () => {
  it('aplica multiples filtros y actualiza URL', async () => {
    render(<RestaurantListPage />, { wrapper: RouterWrapper })

    fireEvent.change(screen.getByPlaceholderText('Buscar'), {
      target: { value: 'sushi' },
    })
    fireEvent.click(screen.getByText('Japonesa'))
    fireEvent.click(screen.getByText('Abierto ahora'))

    await waitFor(() => {
      expect(window.location.search).toContain('q=sushi')
      expect(window.location.search).toContain('category=japanese')
      expect(window.location.search).toContain('isOpen=true')
    })

    await waitFor(() => {
      const cards = screen.getAllByTestId('restaurant-card')
      cards.forEach(card => {
        expect(card).toHaveTextContent(/japonesa/i)
      })
    })
  })
})
```

### 3. Cache Invalidation

**Que testear:**
- Los datos se cachean correctamente
- `invalidateQueries` limpia el cache
- `refetch` fuerza nueva peticion
- El prefetching funciona para detalles

**Test de integracion:**

```typescript
describe('Cache', () => {
  it('usa datos cacheados en navegacion back', async () => {
    const { queryClient } = render(<App />)

    await waitForRestaurantList()

    fireEvent.click(screen.getByText('Restaurante 1'))
    await waitForRestaurantDetail()

    expect(fetchSpy).toHaveBeenCalledTimes(2)

    fireEvent.click(screen.getByText('Volver'))
    await waitForRestaurantList()

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(queryClient.getQueryData(['restaurants', 'list'])).toBeDefined()
  })
})
```

### 4. Feature Flags - Asignacion y Persistencia

**Que testear:**
- Primera visita asigna variante aleatoriamente
- Segunda visita usa variante guardada
- Se trackea exposicion al experimento
- Variantes distintas renderizan UI distinta

**Test unitario:**

```typescript
describe('FeatureFlagService', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('asigna variante aleatoriamente en primera visita', () => {
    const variant = featureFlagService.getVariant('restaurant_card_layout')
    expect(['compact', 'detailed']).toContain(variant)
  })

  it('persiste variante para visitas futuras', () => {
    const firstVariant = featureFlagService.getVariant('restaurant_card_layout')
    const secondVariant = featureFlagService.getVariant('restaurant_card_layout')
    expect(secondVariant).toBe(firstVariant)
  })

  it('trackea exposicion al experimento', () => {
    const trackSpy = vi.spyOn(analytics, 'track')
    featureFlagService.getVariant('restaurant_card_layout')
    expect(trackSpy).toHaveBeenCalledWith('ExperimentExposed', {
      experimentId: 'restaurant_card_layout',
      variant: expect.any(String),
    })
  })
})
```

### 5. Error Boundaries

**Que testear:**
- Error en componente hijo es capturado
- Se muestra UI de fallback
- El error se reporta al ErrorReporter
- El resto de la app sigue funcionando

**Test de integracion:**

```typescript
describe('ErrorBoundary', () => {
  it('captura error y muestra fallback', () => {
    const ThrowError = () => {
      throw new Error('Test error')
    }

    const errorReporterSpy = vi.spyOn(errorReporter, 'captureException')

    render(
      <ErrorBoundary fallback={<div>Algo salio mal</div>}>
        <ThrowError />
      </ErrorBoundary>
    )

    expect(screen.getByText('Algo salio mal')).toBeInTheDocument()
    expect(errorReporterSpy).toHaveBeenCalledWith(
      expect.any(Error),
      expect.any(Object)
    )
  })
})
```

### 6. Fake API - Simulacion de Errores

**Que testear:**
- El error handler de TanStack Query se activa
- Se muestra UI de error apropiada
- El retry funciona correctamente
- Los errores se loguean

**Test de integracion:**

```typescript
describe('Manejo de errores API', () => {
  it('muestra error y permite reintentar', async () => {
    server.use(
      rest.get('/api/restaurants', (req, res, ctx) => {
        return res.once(ctx.status(500), ctx.json({ error: 'Server error' }))
      })
    )

    render(<RestaurantList />)

    await waitFor(() => {
      expect(screen.getByText(/ocurrio un error/i)).toBeInTheDocument()
    })

    server.resetHandlers()

    fireEvent.click(screen.getByText('Reintentar'))

    await waitFor(() => {
      expect(screen.getAllByTestId('restaurant-card')).toHaveLength(10)
    })
  })
})
```

---

## Estructura de Tests

```
web/src/
├── __tests__/
│   └── setup.ts           # Setup global (MSW, providers)
├── api/
│   └── __tests__/
│       └── fake-api.test.ts
├── features/
│   └── restaurants/
│       └── __tests__/
│           ├── RestaurantList.test.tsx
│           ├── RestaurantCard.test.tsx
│           └── useRestaurants.test.ts
├── experiments/
│   └── __tests__/
│       └── feature-flags.test.ts
└── e2e/
    ├── restaurant-search.spec.ts
    └── restaurant-detail.spec.ts
```

---

## Integracion con CI

```yaml
test:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4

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
      uses: codecov/codecov-action@v3
```

---

## Uso de IA en Testing

### Que pedir a la IA

| Tarea | Cuando usar IA | Ejemplo de prompt |
|-------|----------------|-------------------|
| **Generar casos de prueba** | Para features bien definidos | "Genera tests para el hook useRestaurants que cubran loading, error, success y paginacion" |
| **Crear mocks y fixtures** | Datos de prueba extensos | "Crea 20 restaurantes de prueba con datos variados para probar filtros" |
| **Escribir tests de regresion** | Bugs reportados | "Escribe un test que verifique que el bug #123 no vuelva a ocurrir" |
| **Generar tests de accesibilidad** | Componentes nuevos | "Genera tests axe-core para el componente RestaurantCard" |

### Que NO delegar a la IA

| Decision | Por que es humana |
|----------|-------------------|
| **Que testear** | Requiere conocimiento del negocio y riesgos |
| **Prioridad de tests** | Depende de criticidad y probabilidad de fallo |
| **Validacion de behavior critico** | El humano debe entender el test, no solo ejecutarlo |
| **Umbrales de coverage** | Depende del contexto del proyecto |
| **Trade-offs velocidad vs confianza** | Depende de constraints de CI/CD |

### Como validar tests generados por IA

1. **Leer el test linea por linea** — Entender que hace cada assertion
2. **Verificar que testea behavior, no implementacion** — No testear detalles internos
3. **Romper el test intencionalmente** — Cambiar codigo y ver si falla correctamente
4. **Revisar edge cases** — La IA puede omitir casos limite
5. **Cuestionar los mocks** — Los mocks muy amplios pueden esconder bugs

### Ejemplo: Prompt y validacion

**Prompt:**
> Genera tests para el componente SearchBar que cubra: input con debounce de 300ms, clear button, y tracking del evento SearchPerformed.

**Output de IA:** (tests generados)

**Validacion humana:**
- [x] El debounce se testea con `vi.useFakeTimers()`?
- [x] El clear button limpia el input Y el search param?
- [x] Se verifica que `track('SearchPerformed')` se llama con el query?
- [x] Hay test para query vacio (edge case)?
- [ ] Falta test para caracteres especiales en el query

---

## Metricas de Calidad

| Metrica | Objetivo | Herramienta |
|---------|----------|-------------|
| Coverage de lineas | > 70% | Vitest/Jest coverage |
| Coverage de branches | > 60% | Vitest/Jest coverage |
| Tests flaky | < 2% | CI monitoring |
| Tiempo de CI | < 5 min | GitHub Actions |
| Bugs de regresion/mes | < 2 | Tracking manual |

---

## Proximos Pasos

1. [ ] Configurar Vitest con cobertura
2. [ ] Configurar MSW para mock de Fake API en tests
3. [ ] Escribir tests para `useRestaurants`, `useRestaurantDetail`
4. [ ] Escribir tests para `RestaurantList`, `RestaurantCard`
5. [ ] Configurar Playwright para E2E
6. [ ] Escribir 2-3 E2E tests criticos (busqueda, filtros, detalle)
7. [ ] Configurar Jest para mobile
8. [ ] Portar tests de web a mobile donde aplique
