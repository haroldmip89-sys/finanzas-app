# Refactorización del código existente

Estado: hecha (queda un resto de F5, anotado en `docs/pending-fixes.md`)

## Objetivo

Aplicar `docs/refactor-nextjs-neon.md` al código que ya existía antes de las reglas y que quedó anotado en `docs/pending-fixes.md`, **sin cambiar el comportamiento** de la app. Aprobada por el usuario junto con la parte 018c-3.

## Alcance

1. **A5, lógica duplicada:** `assertCategory` estaba repetida en el servicio de presupuestos y en el de compras evitadas. Pasa a `assertExpenseCategory` en `src/modules/categories/services/category-guards.ts`, con sus tests. Cada servicio conserva su mensaje de "no es de gasto" y las compras evitadas su excepción de categoría archivada ya usada.
2. **D8, componentes entre módulos:** suben a `src/components/shared` `month-switcher`, `category-icon` y `dashboard-section`; `category-icon-keys` sube a `src/lib`. Se actualizan todos los imports.
3. **E6 y F5, constantes y textos repetidos:**
   - Mensajes de validación de importes e identificadores en `src/lib/validation.ts` (antes repetidos en diez esquemas).
   - Etiqueta "Guardando..." en `src/lib/ui-texts.ts` (diez botones).
   - Los diez `error.tsx` repetían el mismo componente: ahora re-exportan `SegmentError` (`src/components/shared/segment-error.tsx`).
   - Tiempos y límites con nombre: `MS_PER_MINUTE` y `MS_PER_DAY` (`src/lib/time.ts`), `DUE_REMINDERS_LIMIT` y `DUE_REMINDERS_REFETCH_MS` (compras evitadas), `QUERY_RETRY_MAX_DELAY_MS`.
4. **B5:** se revisó el código buscando valores que dependan del usuario y vivan en el código: no hay ninguno (la compra consciente ya usa `user_settings`).

## No incluye

- Cambios de comportamiento, de datos o migraciones.
- Extraer cada texto suelto del JSX que aparece una sola vez: queda como resto de F5 (se hará módulo por módulo al tocarlos).

## Criterios de aceptación

- AC1: `npm run lint`, `npm run test` y `npm run build` pasan; ningún test existente cambia de comportamiento.
- AC2: ningún módulo importa componentes de otro módulo para `MonthSwitcher`, el icono de categoría ni la sección del Inicio.
- AC3: los dos servicios usan el mismo guard y mantienen sus mensajes.

## Notas

- Verificado con 1098 tests (107 archivos) y build.
