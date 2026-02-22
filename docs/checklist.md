# Checklist del Proyecto - Mesa247

Este documento registra el estado actual del proyecto Mesa247 B2C Marketplace: que se implemento, que quedo pendiente por limitaciones de tiempo, y los proximos pasos para produccion.

---

## Que se implemento

### Infraestructura

- [x] **Monorepo estructurado** — Directorios `/web` y `/mobile` independientes con estructura feature-based
- [x] **Configuracion Vite + React 19** — Build tool, HMR, path aliases
- [x] **Configuracion Expo SDK 52** — Expo Router, configuracion de TypeScript
- [x] **TypeScript strict** — `strict: true`, sin `any`, sin `unknown`
- [x] **ESLint + Prettier** — Reglas consistentes en web y mobile
- [x] **Path aliases** — `@/` apuntando a `src/` en web

### Fake API

- [x] **Fake API completa** (`api/fake-api.ts`) — Simula REST API
  - [x] Paginacion (`page`, `pageSize`)
  - [x] Busqueda (`q`) con matching en nombre, descripcion, tags
  - [x] Filtros (`category`, `priceRange`, `isOpen`, `rating`)
  - [x] Sorting (`sort`: rating, distance, relevance)
  - [x] Latencia simulada (200-600ms aleatorio)
  - [x] Simulacion de errores (5% probabilidad o flag manual)
- [x] **Datos ficticios** (`api/data/restaurants.json`) — 50+ restaurantes con datos variados
- [x] **Tipos estrictos** (`api/types.ts`) — Interfaces para requests y responses

### Web App

- [x] **Listado de restaurantes** — Pagina principal con cards
- [x] **Busqueda con debounce** — 300ms delay, actualiza URL
- [x] **Panel de filtros** — Categoria, precio, abierto ahora, rating
- [x] **Sorting** — Por rating, distancia, relevancia
- [x] **Paginacion** — Con `keepPreviousData` para transiciones suaves
- [x] **Detalle de restaurante** — Informacion completa, horario, mapa placeholder
- [x] **URL state** — Filtros y busqueda reflejados en search params
- [x] **Error handling** — Estados de error con retry
- [x] **Loading states** — Skeletons y spinners apropiados

### Mobile App

- [x] **Listado de restaurantes** — FlatList optimizado con `keyExtractor`, `getItemLayout`
- [x] **Detalle de restaurante** — Modal o pantalla push
- [x] **Bottom sheet de filtros** — Implementado con gestos nativos
- [x] **Busqueda con debounce** — Consistente con web
- [x] **Pull to refresh** — Integrado con TanStack Query
- [x] **Tabs de navegacion** — Expo Router tabs

### Tracking / Analytics

- [x] **Analytics facade** (`tracking/`) — Interfaz `AnalyticsProvider`
- [x] **ConsoleProvider** — Implementacion de desarrollo
- [x] **Eventos definidos:**
  - [x] `SearchPerformed` — `{ query, resultsCount }`
  - [x] `FilterApplied` — `{ filterType, filterValue }`
  - [x] `RestaurantViewed` — `{ restaurantId, restaurantName }`
  - [x] `ExperimentExposed` — `{ experimentId, variant }`
- [x] **Tracking hooks** — `useTrackScreenView`, `useTrackEvent`

### Feature Flags / Experimentos

- [x] **FeatureFlagService** (`experiments/`) — Asignacion y persistencia
- [x] **Persistencia** — localStorage (web) / AsyncStorage (mobile)
- [x] **Consistencia de variantes** — Una vez asignada, no cambia
- [x] **Experimento concreto** — `restaurant_card_layout` (compact vs detailed)
- [x] **Tracking de exposicion** — Se trackea cuando el usuario ve la variante

### Observabilidad

- [x] **Interfaces definidas** (`observability/`):
  - [x] `Logger` — info, warn, error
  - [x] `Metrics` — timing, increment
  - [x] `ErrorReporter` — captureException, captureMessage
- [x] **Implementaciones console** — Para desarrollo
- [x] **Error Boundaries** — En root y features principales
- [x] **Preparado para Sentry** (web) — Interfaces compatibles
- [x] **Preparado para Crashlytics** (mobile) — Interfaces compatibles

### Documentacion

- [x] **ADR-001** — Estructura del proyecto y capas
- [x] **ADR-002** — Server state + caching + estado global
- [x] **ADR-003** — Observabilidad + tracking + feature flags
- [x] **Diagramas Mermaid** — Data flow, tracking, arquitectura, feature flags
- [x] **Testing plan** — Niveles, herramientas, casos criticos
- [x] **README completo** — Setup, arquitectura, decisiones

---

## Que quedo pendiente (limitaciones de tiempo)

### Testing

- [ ] **Tests unitarios** — Solo plan documentado, no implementados
- [ ] **Tests de integracion** — Solo plan documentado
- [ ] **Tests E2E** — Solo plan documentado
- [ ] **Configuracion Vitest** — Solo archivo ejemplo
- [ ] **Configuracion Playwright** — No configurado
- [ ] **Configuracion Detox** — No configurado

**Justificacion:** El scope priorizo la arquitectura funcional y documentacion. Los tests estan disenados en el plan pero no implementados. El tiempo requerido seria ~16-24 horas adicionales.

### Integraciones reales

- [ ] **Sentry conectado** — Interfaces listas, SDK no instalado
- [ ] **Crashlytics conectado** — Interfaces listas, SDK no instalado
- [ ] **Plataforma de feature flags** — Sistema local funciona, no LaunchDarkly/Statsig
- [ ] **Analytics real** — ConsoleProvider funcional, no Segment/Amplitude

**Justificacion:** Conectar servicios reales requiere cuentas, API keys, configuracion de source maps (Sentry), y tiempo de validacion. Las interfaces estan disenadas para que la integracion sea directa.

### Performance avanzada

- [ ] **Virtualizacion en web** — Listas largas sin react-window/react-virtuoso
- [ ] **FlashList mobile** — Usando FlatList estandar
- [ ] **Image caching** — Sin expo-image ni react-native-fast-image
- [ ] **Bundle analysis** — Sin rollup-plugin-visualizer configurado

**Justificacion:** Para 50-100 restaurantes, FlatList y listas normales funcionan bien. La optimizacion se justificaria con miles de items.

### i18n completo

- [ ] **i18next configurado** — Solo estructura disenada
- [ ] **Archivos de traduccion** — No creados
- [ ] **Hook useTranslation** — No implementado
- [ ] **Cambio de idioma runtime** — No implementado

**Justificacion:** El proyecto es solo para Peru actualmente. i18n se agregaria cuando haya expansion a otros paises.

### Accesibilidad

- [ ] **Auditoria axe-core** — No ejecutada
- [ ] **Labels ARIA completos** — Parcial
- [ ] **Testing con screen readers** — No realizado
- [ ] **Keyboard navigation** — Basica, no completa

**Justificacion:** La accesibilidad base esta presente (semantica HTML, roles basicos), pero una auditoria completa WCAG 2.2 AA requiere revision dedicada.

---

## Proximos pasos para produccion

### Prioridad Alta (antes de lanzar)

| Tarea | Esfuerzo | Descripcion |
|-------|----------|-------------|
| **Conectar API real** | 8-16h | Reemplazar Fake API con endpoints reales, ajustar tipos |
| **Integrar Sentry** | 4h | Instalar SDK, configurar source maps, conectar ErrorReporter |
| **Integrar Crashlytics** | 4h | Instalar @react-native-firebase/crashlytics, conectar |
| **Tests criticos** | 16h | Implementar tests del plan: paginacion, filtros, cache |
| **CI/CD pipeline** | 8h | GitHub Actions: typecheck, lint, test, build, deploy |
| **Revision de seguridad** | 4h | Validar inputs, sanitizar datos, headers de seguridad |

### Prioridad Media (primer mes)

| Tarea | Esfuerzo | Descripcion |
|-------|----------|-------------|
| **Analytics real** | 4h | Conectar Segment o Amplitude |
| **Feature flags externos** | 8h | Migrar a LaunchDarkly o Statsig |
| **Image optimization** | 4h | CDN con transformaciones, lazy loading, blur placeholders |
| **E2E tests** | 8h | Playwright para flujos criticos |
| **Monitoring APM** | 4h | DataDog o NewRelic para metricas de performance |

### Prioridad Baja (backlog)

| Tarea | Esfuerzo | Descripcion |
|-------|----------|-------------|
| **i18n completo** | 16h | Cuando haya expansion a otros paises |
| **Offline support mobile** | 16h | Persistencia local, sync, conflict resolution |
| **PWA web** | 8h | Service worker, manifest, offline |
| **Virtualizacion web** | 4h | react-virtuoso para listas muy largas |
| **FlashList mobile** | 2h | Reemplazar FlatList por FlashList |
| **Dark mode** | 8h | Tema oscuro completo en ambas apps |

---

## Metricas de exito

| Metrica | Objetivo | Como medir |
|---------|----------|------------|
| **Tiempo de carga inicial (web)** | < 2s en 3G rapido | Lighthouse, WebPageTest |
| **Time to Interactive (web)** | < 3s | Lighthouse |
| **Crash-free rate (mobile)** | > 99.5% | Crashlytics |
| **API latency P95** | < 500ms | DataDog, NewRelic |
| **Test coverage** | > 70% lineas | Vitest/Jest coverage |
| **Lighthouse score** | > 90 performance | Lighthouse CI |

---

## Notas de handoff

Para quien continue el proyecto:

1. **Leer ADRs primero** — Contexto de todas las decisiones arquitectonicas
2. **Revisar diagramas.md** — Entender el flujo de datos visualmente
3. **Fake API es el punto de entrada** — Todo pasa por `api/fake-api.ts`
4. **TanStack Query es central** — Cache, refetching, estados, todo ahi
5. **Feature flags son locales** — localStorage web, AsyncStorage mobile
6. **Tracking es console.log** — Solo sustituir el provider para produccion
7. **Los tests estan disenados pero no implementados** — Usar `testing-plan.md` como guia
