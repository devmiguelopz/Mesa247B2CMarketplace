# Prueba Senior Frontend (React + React Native) — Mesa247 B2C Marketplace

---

## Objetivo general

Evaluar **criterio senior** para diseñar y justificar una arquitectura frontend moderna
aplicada a un marketplace B2C (feed, búsqueda, filtros, tracking de comportamiento).

Las dimensiones evaluadas son:

- **Performance** — decisiones reales, no micro-optimizaciones teóricas
- **Growth** — experimentos A/B y feature flags
- **Observabilidad** — errores, métricas, alertas, Crashlytics
- **Escalabilidad** — multi-tenant, multi-país, i18n
- **DevExperience** — tooling, convenciones, claridad para el equipo

> ⚠️ **No buscamos mucho código. Buscamos buen criterio + tradeoffs + documentación.**

---

## Stack obligatorio

| Capa | Web | Mobile |
|---|---|---|
| Framework | React (Vite + TypeScript) | React Native (Expo + TypeScript) |
| UI | shadcn/ui | — (componentes nativos o lib a elección) |
| Routing | React Router (u otro justificado) | Expo Router |
| Data fetching | TanStack Query | TanStack Query |
| Estado global | Jotai | Jotai |
| Forms | React Hook Form | React Hook Form |
| Observabilidad | Propuesta propia | Propuesta propia + Crashlytics |

> Se pueden añadir librerías externas si se justifica, pero evitar overengineering.

---

## Tiempo y formato de entrega

- **Tiempo máximo recomendado:** 4 horas
- **Entregable:** un repositorio Git (idealmente uno solo) con esta estructura:

```
/
├── web/       # Vite + React + TS + shadcn
├── mobile/    # Expo + React Native + TS + Expo Router
└── docs/
    ├── adr/           # Architecture Decision Records (mínimo 3)
    ├── diagramas.md   # Diagramas (Mermaid u otro formato en Markdown)
    ├── ai-log.md      # Registro de uso de IA
    └── checklist.md   # Qué se hizo, qué quedó pendiente, próximos pasos
```

> **Importante:** Web y mobile son proyectos independientes.
> Las arquitecturas pueden ser parecidas, pero **no se busca reuso de código** entre ambos.

---

## Contexto del problema

Se está construyendo la **base B2C de Mesa247**.
Referencia visual: [mesa247.pe](https://mesa247.pe)

El flujo representativo que se debe simular es:

1. **Feed / Listado** de restaurantes
2. **Búsqueda** + filtros + sorting + paginación
3. **Detalle** de restaurante
4. **Tracking** de comportamiento (eventos + experimentos / feature flags)

---

## Datos: Fake API

No hay backend real. Se usa **JSON local como base de datos ficticia**.
El candidato inventa la data.

### Requisitos de la Fake API

La capa "Fake API" debe:

- Leer el JSON y devolver resultados como si fuera un API REST
- Soportar los siguientes parámetros:
  - `q` — texto de búsqueda
  - `filters` — filtros aplicados
  - `sort` — criterio de ordenamiento
  - `page` — número de página
  - `pageSize` — cantidad de items por página
- Simular **latencia** aleatoria (ej. entre 200 y 600ms)
- Poder **simular errores** ocasionales (ej. 5% de probabilidad o un flag manual)

---

## Parte A — Web (React + Vite + shadcn)

> Construir lo mínimo funcional para demostrar las decisiones.

### A1) Pantalla de listado

Debe incluir:

- **Listado de items** — cards simples de restaurantes
- **Búsqueda** — con debounce u otra estrategia clara
- **Filtros complejos** — no tiene que ser enorme, pero sí con estructura. Ejemplos:
  - Categoría
  - Precio (rango)
  - Rating mínimo
  - Tags
  - "Abierto ahora"
- **Sorting** — ejemplos:
  - Rating descendente
  - Distancia (fake)
  - Precio ascendente
- **Paginación** — botón "Cargar más" o paginación clásica

### A2) Pantalla de detalle

- Ruta hacia el detalle del restaurante (React Router u otro, pero **justificado**)
- Mostrar campos relevantes:
  - Horario con zona horaria
  - Moneda y país
  - Tags
  - Otros campos que el candidato considere importantes

### A3) Performance (criterio, no micro-optimización)

> No se buscan micro-optimizaciones. Se busca **criterio**.

Preguntas que se deben responder (con implementación o documentación):

- ¿Qué se hace para que el feed escale con listas grandes?
- ¿Qué estrategia de caching se aplica con TanStack Query?
- ¿Qué estado vive en la URL vs estado local vs Jotai?

**Mínimo:** implementar 1–2 decisiones concretas (ej. memoización, virtualización, query keys bien diseñadas). El resto puede estar documentado.

---

## Parte B — Mobile (Expo + RN + Expo Router)

> Mismo caso de uso que web, pero como app nativa.

### B1) Pantallas

| Ruta | Pantalla |
|---|---|
| `/` | Listado de restaurantes |
| `/restaurant/[id]` | Detalle del restaurante |
| Modal / Bottom sheet | Filtros (implementación simple) |

### B2) Performance y UX

- **Explicar** cómo se evitarían los problemas típicos de React Native:
  - Re-renders innecesarios
  - Listas lentas
  - Carga de imágenes
- **Implementar al menos una práctica concreta** (ej. FlatList bien configurado con `keyExtractor`, `getItemLayout`, etc.)
- El resto puede estar **documentado**

---

## Parte C — Tracking, Growth y Experimentos

> Esta parte es **clave** en la evaluación.

### C1) Tracking de comportamiento

Implementar una **capa interna ligera** con estas funciones:

```
track(eventName, payload)        → Registra un evento
identify(userId?)                → Identifica al usuario (stub)
screen(screenName, payload?)     → Registra vista de pantalla
```

**Requisitos:**

- Por ahora debe hacer `console.log`
- Debe estar **diseñada para cambiar de proveedor** sin modificar el código que la usa
  (ej. hoy console, mañana Segment, Amplitude, Mixpanel, etc.)

**Eventos mínimos a implementar:**

| Evento | Cuándo se dispara |
|---|---|
| `SearchPerformed` | Al ejecutar una búsqueda |
| `FilterApplied` | Al aplicar un filtro |
| `RestaurantViewed` | Al entrar al detalle de un restaurante |

### C2) Experimentos / Feature flags

**Proponer un sistema simple de flags y experimentos A/B.**

Ejemplo concreto esperado:
- Variante A muestra **card compacta**
- Variante B muestra **card con más info**

**Implementación aceptable:**

- Random + persistencia en `localStorage` (web) / `AsyncStorage` (mobile)
- O configuración local en un archivo JSON

> **Importante:** documentar el enfoque **como si luego fuera a producción**.
> Explicar cómo se escalaría a una plataforma real de feature flags.

---

## Parte D — Multi-tenant / Multi-país / Moneda / i18n / Timezones

> ⚠️ **No se pide implementar completo. Se pide diseñar.**

### Mínimo requerido en la Fake API y/o modelado de datos

Los datos deben incluir estos campos:

- `tenantId` — identificador del tenant
- `country` — país
- `currency` — moneda
- `timezone` — zona horaria

### Mínimo requerido en el README

Explicar:

1. **¿Cómo se parametriza el tenant?**
   - ¿Subdominio? ¿Header? ¿Config estática?
   - Justificar la elección

2. **¿Cómo formatear moneda y fechas?**
   - Librerías candidatas
   - Justificación de por qué se escogieron unas sobre otras

3. **¿Cómo se haría i18n?**
   - Estructura de archivos de traducción
   - Namespaces
   - Estrategia de fallback

---

## Parte E — Observabilidad

> Se pide una **propuesta seria y práctica** para frontend, no una integración completa.

### Áreas que debe cubrir

| Área | Qué se espera |
|---|---|
| **Errores** | Error boundaries + reporting. Incluir **Crashlytics para mobile** |
| **Performance** | Tiempos de respuesta (API latency percibida), métricas de render |
| **Feature flags / Experiments** | Exposición y resultados medibles |
| **Alertas** | Cómo se alerta al equipo (SLOs, thresholds) y qué dashboards se verían |

### Mínimo requerido

- Diseñar un módulo `observability/` o `telemetry/` con **interfaces**:
  - `logger` — logging estructurado
  - `metrics` — métricas de performance
  - `errors` — captura y reporte de errores
- En la documentación, explicar:
  - Cómo se conectaría a **Crashlytics** (mobile)
  - Qué se usaría para **web** (ej. Sentry)

---

## Parte F — Testing + uso de IA

> **No se piden tests completos.** Se pide un plan + cómo se usaría IA para acelerar.

### Entregable: `docs/testing-plan.md`

Debe incluir:

1. **Qué testear** — niveles: unit / integration / e2e
2. **Qué herramientas** — para web y para mobile
3. **Qué casos críticos** — paginación, filtros, caching, feature flags
4. **Cómo se integra IA en el proceso:**
   - ¿Qué se le pediría a la IA?
   - ¿Cómo se validarían los resultados?
   - ¿Qué decisiones **no** se delegarían a la IA?

---

## Documentación requerida

### 1) README.md ✅ (obligatorio)

Debe incluir:

- [ ] Cómo correr web y mobile
- [ ] Arquitectura (capas / folders) y por qué
- [ ] Manejo de estado: server state vs UI vs global
- [ ] Estrategia de caching con TanStack Query (query keys, invalidación)
- [ ] Performance: qué se haría hoy vs después
- [ ] Multi-tenant / país / moneda / i18n / timezones (enfoque)
- [ ] Observabilidad (enfoque + Crashlytics)
- [ ] Growth / experimentos: cómo se diseñó

### 2) ADRs ✅ (obligatorio — mínimo 3)

Ubicación: `docs/adr/`

| ADR | Tema |
|---|---|
| ADR-001 | Estructura del proyecto y capas |
| ADR-002 | Server state + caching (TanStack Query) + estado global (Jotai) |
| ADR-003 | Observabilidad (Crashlytics + métricas + alertas) y tracking / flags |

> Formato: cortos, 1–2 páginas cada uno.

### 3) Diagramas ✅ (obligatorio)

Ubicación: `docs/diagramas.md` (o `docs/diagrams/*.md`)

Formato sugerido: **Mermaid en Markdown**

Ejemplos esperados:

- **Data flow:** `UI → query → fake API → cache → UI`
- **Tracking / telemetry:** `eventos → collector → provider`

### 4) Checklist ✅ (obligatorio)

Ubicación: `docs/checklist.md`

Debe contener:

- [ ] Qué se hizo
- [ ] Qué quedó pendiente por tiempo
- [ ] Próximos pasos si esto fuera producción

### 5) AI Log ✅ (obligatorio)

Ubicación: `docs/ai-log.md`

Debe contener:

- Qué herramienta de IA se usó
- 5–10 bullets con prompts resumidos ("pedí X, me devolvió Y, validé Z")
- Qué decisiones **no** se delegaron a la IA

---

## Git: commits

> Los commits son parte de la evaluación.

### Se evalúa

- **Commits atómicos** — un cambio lógico por commit
- **Mensajes claros** — idealmente [Conventional Commits](https://www.conventionalcommits.org/)
- **Orden lógico** — setup → feature → docs

### Recomendación

- Entre **5 y 12 commits** (no un solo commit gigante)
- Ejemplo de historial esperado:

```
chore: initial monorepo setup (web + mobile)
feat(api): create fake API layer with latency and error simulation
feat(web): add restaurant list with search, filters and pagination
feat(web): add restaurant detail page
feat(mobile): add restaurant list and detail screens
feat(tracking): implement analytics facade and experiment system
feat(observability): add error boundaries and logging interfaces
docs: add ADR-001, ADR-002, ADR-003
docs: add diagrams, testing plan, checklist and AI log
docs: complete README with architecture and tradeoffs
```

---

## Rúbrica de evaluación

Cada dimensión se puntúa de **0 a 4**:

| Dimensión | Qué se evalúa |
|---|---|
| **Arquitectura y estructura** | Capas, modularidad, escalabilidad |
| **Estado y data fetching** | TanStack Query, separación server/UI/global, query keys |
| **Performance** | Listas, renders, caching, estrategia realista |
| **Observabilidad** | Errores, métricas, Crashlytics, alertas, flags |
| **DX** | Tooling, scripts, linting, claridad para correr |
| **Escalabilidad del equipo** | Convenciones, docs, ownership |
| **Comunicación escrita** | Tradeoffs claros, ADRs útiles, sin humo |
| **Git + uso de IA** | Higiene de commits + ai-log honesto |

### 🔴 Red flags (lo que se penaliza)

- Overengineering sin justificar
- Organización confusa / "todo en components"
- No documentar decisiones
- Ignorar performance / UX
- No separar server state vs UI state

### 🟢 Green flags (lo que se premia)

- Tradeoffs explícitos ("hoy hago X, luego Y, por esto")
- Carpeta / arquitectura consistente
- Observabilidad pensada para producción
- Enfoque de growth / experimentos aterrizado
- Claridad brutal en README + ADRs

---

## Parte oral (20 min post-entrega)

Después de entregar, se hará una sesión de **~15–20 minutos** donde el candidato defiende sus decisiones.

### Guía de preguntas esperadas

1. **Estado** — ¿Qué parte del estado va en URL, qué en TanStack Query, qué en Jotai?
2. **Query keys** — ¿Cómo diseñarías query keys e invalidación en un catálogo grande?
3. **Escalabilidad** — ¿Qué harías para escalar performance a 10k items? (web y RN)
4. **Métricas** — ¿Cómo instrumentarías "tiempo de respuesta percibida"?
5. **Multi-tenant** — ¿Cómo modelas multi-tenant + multi-moneda + timezones sin dolor?
6. **Experimentos** — ¿Cómo ejecutarías un A/B sin romper métricas ni introducir sesgos?
7. **CI/CD** — ¿Qué automatizarías para no degradar DX?

> Preparar respuestas concretas para cada punto, con ejemplos de código o diagramas si es posible.

---

## Nota final

> **No se pide "terminar una app".**
> Se pide demostrar **criterio senior** con un MVP pequeño + documentación fuerte.

Lo que importa:

```
 70%  →  Documentación, tradeoffs, decisiones justificadas
 20%  →  Código funcional mínimo que respalde las decisiones
 10%  →  Pulido visual / completitud de features
```

---

## Resumen del checklist de entrega

| Entregable | Ubicación | Estado |
|---|---|---|
| App web funcional | `/web` | ⬜ |
| App mobile funcional | `/mobile` | ⬜ |
| Fake API con latencia y errores | `/web/src/api/` y `/mobile/api/` | ⬜ |
| README completo | `README.md` | ⬜ |
| ADR-001: Estructura | `docs/adr/ADR-001.md` | ⬜ |
| ADR-002: State + Caching | `docs/adr/ADR-002.md` | ⬜ |
| ADR-003: Observabilidad + Tracking | `docs/adr/ADR-003.md` | ⬜ |
| Diagramas | `docs/diagramas.md` | ⬜ |
| Testing plan | `docs/testing-plan.md` | ⬜ |
| Checklist | `docs/checklist.md` | ⬜ |
| AI Log | `docs/ai-log.md` | ⬜ |
| Commits limpios (5–12) | Git history | ⬜ |
