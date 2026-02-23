# AI Log - Mesa247

Este documento registra el uso de herramientas de IA durante el desarrollo del proyecto Mesa247 B2C Marketplace, incluyendo prompts resumidos, validaciones realizadas, y decisiones que no se delegaron a la IA.

---

## Herramienta utilizada

**Claude Code** - Modelos: claude-sonnet-4-5, claude-opus-4-5

**Fecha de desarrollo:** Febrero 2026

---

## Sesiones y prompts

### Sesion 1: Setup inicial del monorepo

**Prompt resumido:**
> Configura un proyecto con dos apps: web (Vite + React 19 + TypeScript + shadcn/ui + React Router v7 + TanStack Query v5 + Jotai) y mobile (Expo SDK 52 + React Native + Expo Router v4 + TanStack Query v5 + Jotai). Estructura feature-based sin codigo compartido.

**Output:** Estructura de carpetas completa, `tsconfig.json` con `strict: true`, ESLint + Prettier, path aliases `@/`.

**Validacion realizada:**
- Verifique que `tsconfig.json` tuviera `strict: true` y `noUncheckedIndexedAccess: true`
- Verifique que los path aliases funcionaran con Vite (`vite.config.ts` resolve)
- Corregi configuracion de Prettier para no usar punto y coma

---

### Sesion 2: Fake API layer completa

**Prompt resumido:**
> Crea una Fake API que simule endpoints REST: `fetchRestaurants(params)` con paginacion, busqueda por `q`, filtros (`category`, `priceRange`, `minRating`, `tags`, `isOpen`), sorting (6 criterios). Simula latencia 200-600ms y errores 5%. Tipos estrictos, sin `any`.

**Output:** `fake-api.ts` con 4 funciones, `types.ts` con interfaces tipadas, `restaurants.json` con 50+ restaurantes variados.

**Validacion realizada:**
- Revise que no hubiera `any` ni `unknown` en ningun tipo
- Verifique que los filtros combinados funcionaran (categoria + precio + rating)
- Probee `setForceError(true)` manualmente
- Ajuste la logica de sorting por `newest` que faltaba

---

### Sesion 3: Web listado con useInfiniteQuery + URL state

**Prompt resumido:**
> Implementa el listado de restaurantes con: `useInfiniteQuery` para paginacion infinita, busqueda con debounce 400ms, URL state con `useSearchParams` para filtros y sort. Integra tracking de eventos.

**Output:** `useRestaurants.ts`, `RestaurantListPage.tsx`, `SearchBar.tsx`, sincronizacion con URL.

**Validacion realizada:**
- Verifique que `useInfiniteQuery` usara `initialPageParam: 1` y `getNextPageParam` correcto
- Verifique que los search params se parsearan con valores default
- Verifique que `fetchNextPage()` acumulara paginas en `data.pages[]`
- Agregue `React.memo` a `RestaurantCard` que faltaba

---

### Sesion 4: Web filtros (FiltersSheet + SortSelector)

**Prompt resumido:**
> Crea un panel de filtros con shadcn Sheet: categoria (select), rango de precio (slider 1-4), rating minimo (slider), tags (checkboxes), abierto ahora (checkbox). Sorting con 5 criterios. Usa React Hook Form para estado del form.

**Output:** `FiltersSheet.tsx`, `SortSelector.tsx`, atoms de Jotai para estado de filtros.

**Validacion realizada:**
- Verifique que el form usara `useForm` de React Hook Form con tipos explititos
- Verifique que "Limpiar" reseteara el form Y los atoms
- Verifique que "Aplicar" actualizara URL params y triggereara refetch
- Agregue tracking de `FilterApplied` y `SortChanged`

---

### Sesion 5: Web detalle con Intl formatters

**Prompt resumido:**
> Crea la pagina de detalle de restaurante mostrando: imagen hero, informacion basica, horario formateado con timezone usando `Intl.DateTimeFormat`, precio formateado con moneda usando `Intl.NumberFormat`. Implementa prefetching en hover de cards.

**Output:** `RestaurantDetailPage.tsx`, `useRestaurantDetail.ts`, `usePrefetchRestaurant.ts`.

**Validacion realizada:**
- Verifique que `Intl.DateTimeFormat` recibiera `timeZone: restaurant.timezone`
- Verifique que `Intl.NumberFormat` recibiera `currency: restaurant.currency`
- Verifique que el prefetch se conectara a `onMouseEnter` del card
- Agregue fallback para datos faltantes (telefono null, direccion undefined)

---

### Sesion 6: Mobile HomeScreen con FlatList optimizado

**Prompt resumido:**
> Implementa HomeScreen con FlatList optimizado: `windowSize=10`, `maxToRenderPerBatch=10`, `getItemLayout` para altura fija, `removeClippedSubviews`. Integra SearchBar nativo, FilterSheet modal, SortPicker modal. Variantes A/B de RestaurantCard.

**Output:** `index.tsx` (HomeScreen), componentes nativos, configuracion de FlatList.

**Validacion realizada:**
- Verifique que `keyExtractor` retornara `String(item.id)` no `item.id` (number)
- Verifique que `getItemLayout` tuviera la altura correcta (112px variante A, 300px variante B)
- Verifique que `React.memo` se usara en RestaurantCard
- Agregue `useCallback` para `renderItem` y `keyExtractor`

---

### Sesion 7: Mobile SearchScreen con debounce

**Prompt resumido:**
> Implementa SearchScreen con TextInput nativo, debounce de 400ms, estados diferenciados para "sin busqueda" vs "busqueda sin resultados". Empty states con ilustracion.

**Output:** `search.tsx`, `SearchBar.tsx` nativo, `EmptyState.tsx`.

**Validacion realizada:**
- Verifique que el debounce usara el hook generico `useDebounce<string>`
- Verifique que el empty state mostrara mensaje diferente si `q` esta vacio vs si no hay resultados
- Agregue boton de clear en SearchBar cuando hay texto

---

### Sesion 8: Mobile DetailScreen con expo-image

**Prompt resumido:**
> Implementa DetailScreen con hero image usando expo-image, ScrollView con secciones: info basica, badge abierto/cerrado, tags, info card (direccion, telefono, moneda), horario, coordenadas.

**Output:** `[id].tsx`, integracion con expo-image, formatters con Intl.

**Validacion realizada:**
- Verifique que expo-image usara `contentFit="cover"` y `transition={200}`
- Verifique que los formatters usaran las utilidades de `lib/format.ts`
- Verifique que el back button tuviera el tint color correcto (`#FF6B35`)
- Agregue tracking de `RestaurantDetail` screen view

---

### Sesion 9: Tracking facade (web + mobile)

**Prompt resumido:**
> Crea un modulo de tracking con provider pattern: interfaz `AnalyticsProvider` con `track()`, `identify()`, `screen()`. ConsoleProvider para desarrollo. Eventos: SearchPerformed, FilterApplied, SortChanged, RestaurantCardClicked, RestaurantViewed, LoadMoreClicked, ExperimentExposed.

**Output:** `tracking/` con facade, tipos, provider console.

**Validacion realizada:**
- Verifique que la interfaz fuera minimal pero extensible
- Verifique que `setAnalyticsProvider()` permitiera cambiar en runtime
- Cree hooks `useTrackEvent` y `useTrackScreenView` para mejor DX
- Agregue `AppOpened` y `PageChanged` para mobile

---

### Sesion 10: Feature flags A/B con persistencia

**Prompt resumido:**
> Implementa sistema de feature flags con persistencia (localStorage web, AsyncStorage mobile). Asignacion aleatoria 50/50 consistente. Experimento `restaurant_card_layout`: variante A (compacta 112px) vs B (extendida 300px). Trackear ExperimentExposed.

**Output:** `experiments/` con service, config, tipos, hook.

**Validacion realizada:**
- Verifique que la variante se persistiera correctamente al primer acceso
- Verifique que `ExperimentExposed` se trackeara SOLO en primera asignacion
- Verifique que llamadas subsecuentes retornaran la variante guardada sin trackear
- Agregue `clearExperiments()` para testing

---

### Sesion 11: Observabilidad (Logger, Metrics, ErrorReporter)

**Prompt resumido:**
> Crea el modulo de observabilidad con interfaces: Logger (info, warn, error), Metrics (timing, increment), ErrorReporter (captureException, captureMessage). Implementaciones console para desarrollo. Error Boundaries en ambas apps.

**Output:** `observability/` con interfaces e implementaciones, `ErrorBoundary.tsx`.

**Validacion realizada:**
- Verifique que las interfaces fueran compatibles con Sentry y Crashlytics
- Verifique que `ErrorBoundary.componentDidCatch` llamara a `errorReporter.captureException`
- Agregue `componentStack` al contexto del error
- Verifique que el fallback UI fuera usable y tuviera boton de retry

---

### Sesion 12: Documentacion completa

**Prompt resumido:**
> Genera toda la documentacion: ADR-001 (estructura y capas), ADR-002 (state management con TanStack Query v5 + Jotai), ADR-003 (observabilidad + tracking + flags), diagramas Mermaid, testing plan, checklist, README principal.

**Output:** Todos los archivos en `/docs`.

**Validacion realizada:**
- Corregi uso de `gcTime` (v5) en lugar de `cacheTime` (v4)
- Corregi `placeholderData: keepPreviousData` (v5) en lugar de `keepPreviousData: true` (v4)
- Verifique que los diagramas Mermaid renderizaran correctamente en GitHub
- Agregue mas detalle a los casos criticos de testing
- Corregi alturas de cards A/B: 112px vs 300px (no 100px vs 200px)

---

## Decisiones NO delegadas a la IA

Estas decisiones requirieron criterio humano y no se delegaron al asistente:

| Decision | Razon por la cual es humana |
|----------|----------------------------|
| **Separacion URL state vs Jotai** | Definir que va en URL (shareable: busqueda, filtros, sort) vs que va en atoms (efimero: modal abierto, variante A/B) requiere entender la UX deseada. |
| **Estructura del query keys factory** | El patron de keys afecta invalidacion de cache y prefetching. Debe disearse pensando en como evolucionara el dominio (mas entidades, relaciones). |
| **Granularidad de eventos de tracking** | Los eventos son decisiones de producto/negocio. Trackear `SearchPerformed` vs `SearchKeyPressed` depende de que metricas importan. |
| **Eleccion de Jotai sobre Zustand** | Ambos son validos. Jotai tiene 2.6kb vs 4kb, API de atoms vs store. Para toggles de UI simples, Jotai es mas directo. |
| **Que NO implementar (scope)** | Tests, i18n, offline support quedaron fuera por limitaciones de tiempo. Decision humana de prioridades. |
| **Alturas de variantes A/B** | 112px (compacta) vs 300px (extendida) son decisiones de diseno visual basadas en balance info/densidad. |
| **staleTime y gcTime** | 5min listas, 10min detalles, 30min gc. Basado en frecuencia de cambio de datos de restaurantes y UX esperada de navegacion. |
| **Guardar variante en atom Y en storage** | El atom permite re-renders reactivos. El storage permite persistencia entre sesiones. Ambos son necesarios. |

---

## Errores corregidos post-generacion

| Error del AI | Correccion aplicada |
|--------------|---------------------|
| Uso de `cacheTime` (v4) | Corregido a `gcTime` (v5) |
| `keepPreviousData: true` (v4) | Corregido a `placeholderData: keepPreviousData` con import |
| `keyExtractor` retornando number | Corregido a `String(item.id)` |
| `onSuccess` en useQuery (removido en v5) | Corregido a `useEffect` con dependency en `query.data` |
| Faltaba `React.memo` en RestaurantCard | Agregado para evitar re-renders |
| ExperimentExposed trackeado en cada render | Corregido para trackear solo en primera asignacion |
| getItemLayout con altura incorrecta | Corregido a 112px (A) y 300px (B) |

---

## Aprendizajes

1. **La IA es excelente para boilerplate estructurado** - Configuraciones, interfaces, estructura de carpetas, componentes repetitivos se generan rapidamente.

2. **Las decisiones arquitectonicas requieren criterio humano** - La IA puede proponer opciones, pero elegir entre TanStack Query vs SWR vs RTK Query requiere entender el contexto del proyecto.

3. **Validar versiones de librerias es critico** - TanStack Query v4 a v5 tiene breaking changes significativos. La IA puede mezclar patrones de diferentes versiones.

4. **Los prompts especificos dan mejores resultados** - "Usa `gcTime` de TanStack Query v5, no `cacheTime`" es mejor que "configura el cache".

5. **La documentacion es donde la IA mas ahorra tiempo** - ADRs, diagramas, testing plans, READMEs son muy eficientes de generar con IA.

6. **Revisar cada assertion y cada linea** - El codigo generado puede tener bugs sutiles (tipos incorrectos, efectos secundarios, race conditions).

---

## Tiempo estimado ahorrado

| Tarea | Sin IA | Con IA | Ahorro |
|-------|--------|--------|--------|
| Setup inicial (monorepo, configs, linting) | 4h | 1h | 75% |
| Fake API + datos ficticios | 6h | 2h | 67% |
| Listado web completo (infinite scroll, filtros, URL state) | 8h | 3h | 62% |
| Detalle web con formatters Intl | 3h | 1h | 67% |
| Pantallas mobile (HomeScreen, SearchScreen, DetailScreen) | 8h | 3h | 62% |
| Componentes mobile (SearchBar, FilterSheet, SortPicker) | 4h | 1.5h | 62% |
| Tracking facade + experiments | 4h | 1.5h | 62% |
| Observabilidad (interfaces + Error Boundaries) | 3h | 1h | 67% |
| Documentacion completa (ADRs, diagramas, testing plan, README) | 8h | 2h | 75% |
| **Total** | **48h** | **16h** | **67%** |

El ahorro de tiempo (~32 horas) se invirtio en:
- Validacion y correccion de codigo generado
- Decisiones de diseno y arquitectura
- Ajustes finos de UX y performance
- Documentacion de decisiones no delegadas
