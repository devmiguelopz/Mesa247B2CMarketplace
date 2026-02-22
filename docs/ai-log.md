# AI Log - Mesa247

Este documento registra el uso de herramientas de IA durante el desarrollo del proyecto Mesa247 B2C Marketplace, incluyendo prompts resumidos, validaciones realizadas, y decisiones que no se delegaron a la IA.

---

## Herramienta utilizada

**Claude Code** — claude-sonnet-4-5 / claude-opus-4-5

---

## Sesiones y prompts

### Sesion 1: Setup inicial del proyecto

**Prompt resumido:**
> Configura un proyecto con dos apps: web (Vite + React 19 + TypeScript + shadcn/ui + React Router v7 + TanStack Query v5 + Jotai) y mobile (Expo SDK 52 + React Native + Expo Router v4 + TanStack Query v5 + Jotai). Estructura feature-based.

**Output:** Estructura de carpetas, configuracion de TypeScript, ESLint, Prettier, path aliases.

**Validacion realizada:**
- Verifique que `tsconfig.json` tuviera `strict: true`
- Verifique que los path aliases funcionaran (`@/components`)
- Verifique que Prettier no usara punto y coma (segun convenciones)
- Corregi orden de imports en `.eslintrc`

---

### Sesion 2: Fake API layer

**Prompt resumido:**
> Crea una Fake API que simule endpoints REST: `getRestaurants(params)` con paginacion, busqueda, filtros, sorting. Simula latencia (200-600ms) y errores (5%). Usa tipos estrictos, sin `any`.

**Output:** `fake-api.ts`, `types.ts`, `restaurants.json` con 50+ restaurantes.

**Validacion realizada:**
- Revise que no hubiera `any` ni `unknown` en ningun tipo
- Verifique que los filtros combinados funcionaran correctamente
- Probe el error simulation manualmente
- Ajuste la logica de sorting por distancia (estaba invertida)

---

### Sesion 3: Listado web con busqueda + filtros + paginacion

**Prompt resumido:**
> Implementa el listado de restaurantes con: busqueda con debounce 300ms, panel de filtros (categoria, precio, abierto, rating), sorting, paginacion con `keepPreviousData`. Los filtros deben reflejarse en la URL.

**Output:** `useRestaurants.ts`, `RestaurantList.tsx`, `SearchBar.tsx`, `FilterPanel.tsx`, actualizacion de rutas.

**Validacion realizada:**
- Verifique que la query key incluyera todos los parametros
- Verifique que `placeholderData: keepPreviousData` se importara correctamente (v5)
- Verifique que los search params se parsearan con valores default correctos
- Corregi el debounce para que se cancelara en unmount

---

### Sesion 4: Detalle de restaurante web

**Prompt resumido:**
> Crea la pagina de detalle de restaurante mostrando: imagen, info basica, horario formateado con timezone (`Intl.DateTimeFormat`), precio formateado con moneda (`Intl.NumberFormat`). Usa prefetching.

**Output:** `RestaurantDetail.tsx`, `useRestaurantDetail.ts`, actualizacion de rutas.

**Validacion realizada:**
- Verifique que `Intl.DateTimeFormat` recibiera el timezone del restaurante
- Verifique que `Intl.NumberFormat` recibiera la moneda correcta
- Verifique que el prefetch se hiciera en hover del card (web)
- Agregue fallback para datos faltantes (telefono, direccion)

---

### Sesion 5: Pantallas mobile

**Prompt resumido:**
> Implementa las pantallas mobile equivalentes: listado con FlatList optimizado (`keyExtractor`, `getItemLayout`, memoizacion), detalle con modal/push, bottom sheet para filtros.

**Output:** Screens en `app/`, `RestaurantCard.tsx` mobile, `FilterBottomSheet.tsx`.

**Validacion realizada:**
- Verifique que `keyExtractor` retornara string (no number)
- Verifique que los items tuvieran altura fija para `getItemLayout`
- Verifique que `React.memo` se usara correctamente
- Agregue `windowSize` y `maxToRenderPerBatch` para performance

---

### Sesion 6: Analytics facade

**Prompt resumido:**
> Crea un modulo de tracking con provider pattern: interfaz `AnalyticsProvider`, clase `Analytics`, `ConsoleProvider` para desarrollo. Eventos: SearchPerformed, FilterApplied, RestaurantViewed.

**Output:** `tracking/` con `types.ts`, `analytics.ts`, `providers/console.ts`.

**Validacion realizada:**
- Verifique que la interfaz fuera minimal pero extensible
- Verifique que el provider se inyectara correctamente
- Agregue `ExperimentExposed` a los eventos
- Cree hooks `useTrackEvent` y `useTrackScreenView` para DX

---

### Sesion 7: Feature flags A/B

**Prompt resumido:**
> Implementa un sistema de feature flags con persistencia (localStorage web, AsyncStorage mobile). Asignacion aleatoria consistente. Experimento: card compacta vs card detallada.

**Output:** `experiments/` con `types.ts`, `feature-flag-service.ts`, `experiments.ts`.

**Validacion realizada:**
- Verifique que la variante se persistiera correctamente
- Verifique que se trackeara `ExperimentExposed` al obtener variante
- Verifique que no se reasignara en visitas subsecuentes
- Agregue configuracion de experimentos centralizada

---

### Sesion 8: Modulo de observabilidad

**Prompt resumido:**
> Crea el modulo de observabilidad con interfaces: Logger, Metrics, ErrorReporter. Implementaciones console para desarrollo. Error Boundaries en puntos estrategicos.

**Output:** `observability/` con interfaces e implementaciones, `ErrorBoundary.tsx`.

**Validacion realizada:**
- Verifique que las interfaces fueran compatibles con Sentry/Crashlytics
- Verifique que el Error Boundary capturara y reportara correctamente
- Agregue contexto de componente al error
- Verifique que el fallback fuera usable

---

### Sesion 9: Documentacion completa

**Prompt resumido:**
> Genera toda la documentacion: ADR-001 (estructura), ADR-002 (state management), ADR-003 (observabilidad), diagramas Mermaid, testing plan, checklist, README.

**Output:** Todos los archivos en `/docs`.

**Validacion realizada:**
- Corregi imprecision sobre `gcTime` vs `cacheTime` (era v5, no v4)
- Corregi diagrama de arquitectura que tenia flechas incorrectas
- Agregue mas detalle a los casos criticos de testing
- Verifique que los diagramas Mermaid renderizaran correctamente

---

## Decisiones NO delegadas a la IA

Estas decisiones requirieron criterio humano y no se delegaron al asistente:

| Decision | Razon |
|----------|-------|
| **Separacion de estado (URL vs Jotai vs Query)** | Es una decision arquitectonica critica que afecta toda la app. Requiere entender el dominio del negocio y las necesidades de UX (URLs compartibles, consistencia, etc.). |
| **Diseno del query keys factory** | El patron de keys afecta invalidacion, prefetching, y debugging. Debe ser disenado con vision de como evolucionara el dominio. |
| **Granularidad de eventos de tracking** | Los eventos de analytics son decisiones de negocio. Que trackear depende de que metricas importan para el producto. |
| **Eleccion de Jotai sobre Zustand** | Ambos son validos. Elegir Jotai fue decision basada en preferencia de API (atoms vs store) y bundle size para este caso de uso especifico. |
| **Que NO implementar** | Decidir que testing, i18n, offline support, etc. no se implementarian fue decision humana basada en scope y prioridades. |
| **Estructura de datos multi-tenant** | Campos como `tenantId`, `country`, `currency`, `timezone` requieren entender la estrategia de expansion del negocio. |
| **Umbrales de staleTime/gcTime** | 5 min para listados, 10 min para detalles son decisiones basadas en la naturaleza de los datos y UX esperada. |

---

## Errores corregidos

| Error del AI | Correccion |
|--------------|------------|
| Uso de `cacheTime` (v4) en lugar de `gcTime` (v5) | Corregi a `gcTime` y documente el cambio en ADR-002 |
| Import de `keepPreviousData` como opcion en lugar de funcion | Corregi a `import { keepPreviousData }` y uso como `placeholderData: keepPreviousData` |
| `keyExtractor` retornando `item.id` (number) | Corregi a `String(item.id)` |
| Error Boundary sin reporte a ErrorReporter | Agregue `onError` prop conectado al modulo |
| Diagrama con dependencia circular injustificada | Corregi flechas en diagrama de arquitectura |

---

## Aprendizajes

1. **La IA es excelente para boilerplate estructurado** — Configuraciones, interfaces, estructura de carpetas, componentes repetitivos.

2. **Las decisiones arquitectonicas requieren criterio humano** — La IA puede proponer opciones, pero elegir entre TanStack Query vs SWR vs RTK Query requiere entender el contexto.

3. **Validar codigo generado es obligatorio** — Especialmente para versiones de librerias (v4 vs v5), patrones de migracion, y edge cases.

4. **Los prompts especificos dan mejores resultados** — "Usa `placeholderData: keepPreviousData` de TanStack Query v5" es mejor que "maneja paginacion suavemente".

5. **La documentacion es donde la IA mas ahorra tiempo** — ADRs, diagramas, testing plans, READMEs son muy eficientes de generar con IA.

---

## Tiempo estimado ahorrado

| Tarea | Tiempo sin IA | Tiempo con IA | Ahorro |
|-------|--------------|---------------|--------|
| Setup inicial | 4h | 1h | 75% |
| Fake API + datos | 6h | 2h | 67% |
| Listado web completo | 8h | 3h | 62% |
| Pantallas mobile | 8h | 3h | 62% |
| Tracking + flags | 4h | 1.5h | 62% |
| Observabilidad | 3h | 1h | 67% |
| Documentacion completa | 8h | 2h | 75% |
| **Total** | **41h** | **13.5h** | **67%** |

El ahorro de tiempo se invirtio en validacion, ajustes, y decisiones de diseno.
