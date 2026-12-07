# Deuda técnica activa

Lo que se detecta al aplicar `docs/refactor-nextjs-neon.md` y no se corrige en el momento. Sin pull requests: cada fila lleva la regla que se incumple, la fecha en que se detectó y el estado.

**Estados:** 🆕 Reportado · ⏳ Pendiente de spec de refactorización · ✅ Subsanada (con la fecha)

Cuando una fila queda ✅, se deja una semana para que se vea y luego se borra.

## Prioridad 🔴 CRÍTICA

| Módulo | Problema | Regla | Detectado | Estado |
|--------|----------|-------|-----------|--------|
| — | Sin pendientes | — | — | — |

## Prioridad 🟠 ALTA

| Módulo | Problema | Regla | Detectado | Estado |
|--------|----------|-------|-----------|--------|
| — | Sin pendientes | — | — | — |

## Prioridad 🟡 MEDIA

| Módulo | Problema | Regla | Detectado | Estado |
|--------|----------|-------|-----------|--------|
| budgets, avoided-purchases | `assertCategory` duplicada: extraída a `assertExpenseCategory` (categories/services/category-guards.ts) | A5 | 2026-12-06 | ✅ 2026-12-06 |
| budgets, avoided-purchases, dashboard | `MonthSwitcher`, `category-icon` y `dashboard-section` movidos a `components/shared` (y `category-icon-keys` a `lib`) | D8 | 2026-12-06 | ✅ 2026-12-06 |
| varios | Constantes sueltas (tiempos, límites) con nombre; mensajes de importes y "Guardando..." compartidos; los 10 `error.tsx` comparten `SegmentError`. No hay valores de usuario fuera de `user_settings` | B5, E6 | 2026-12-06 | ✅ 2026-12-06 |
| varios (UI) | Quedan textos de interfaz que aparecen una sola vez dentro del JSX: se extraen módulo por módulo al tocarlos (spec 020, resto de F5) | F5 | 2026-12-06 | ⏳ |

## Prioridad 🔵 MENOR

| Módulo | Problema | Regla | Detectado | Estado |
|--------|----------|-------|-----------|--------|
| — | Sin pendientes | — | — | — |
