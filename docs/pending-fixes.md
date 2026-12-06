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
| budgets, avoided-purchases | `assertCategory` está duplicada en `budgets.service.ts` y `avoided-purchases.service.ts`: extraer a un helper compartido de categorías | A5 | 2026-12-06 | ⏳ |
| budgets, avoided-purchases, dashboard | `MonthSwitcher` (presupuestos), `category-icon` (categorías) y `dashboard-section` (inicio) se importan desde otros módulos: subir a `components/shared` | D8 | 2026-12-06 | ⏳ |
| varios (UI) | Textos de interfaz y mensajes sueltos en el JSX de los componentes: extraer a constantes del módulo | F5 | 2026-12-06 | ⏳ |
| varios | Constantes y valores sueltos (tiempos, límites, umbrales) que no están en `constants/`; los que dependan del usuario, a `user_settings` | B5, E6 | 2026-12-06 | ⏳ |

## Prioridad 🔵 MENOR

| Módulo | Problema | Regla | Detectado | Estado |
|--------|----------|-------|-----------|--------|
| — | Sin pendientes | — | — | — |
