# Resumen financiero semanal

Estado: hecha (falta tu revisión con sesión)

## Objetivo

Una página que responde en un vistazo "¿cómo me fue esta semana?": cuánto gastaste, cómo se compara con la semana anterior, en qué categorías, cuánto evitaste y cuál fue el resultado neto de la semana (BRIEF §5.7). Es una página que **consultas tú**: sin notificaciones, sin correos y sin mensajes que culpen.

No cambia datos: no hay migración ni tablas nuevas. Todo se calcula con transacciones y compras evitadas que ya existen.

Referencias: `docs/BRIEF.md §5.7`, specs 009 y 017 (dashboard y evolución del gasto), 010a (compras evitadas), `docs/refactor-nextjs-neon.md`.

## Decisiones (con mi recomendación)

1. **Qué es una semana:** de lunes a domingo, en America/Lima. La semana en curso se compara con la anterior **hasta el mismo día de la semana** (como ya se hace con los meses). Una semana pasada se compara completa con la anterior completa.
2. **Dónde vive:** ruta propia `/weekly` ("Resumen semanal"). Se llega desde una tarjeta en Inicio y desde Ajustes, igual que "Compras evitadas". No se agrega un quinto destino al menú.
3. **Selector de semana:** botones "semana anterior" y "semana siguiente" (la siguiente se desactiva en la semana en curso) y el rango escrito en texto ("lun 1 – dom 7 dic"). No se puede ir al futuro.
4. **"Evolución del dinero disponible":** el BRIEF la menciona, pero el dinero disponible se calcula en vivo y no se guarda su historial, así que no se puede mostrar su evolución real sin guardar fotos diarias (eso sería una spec aparte). Esta spec muestra en su lugar el **resultado neto de la semana** (ingresos menos gastos) con el texto fijo "No incluye ajustes de saldo ni transferencias". Se anota la diferencia en el BRIEF.
5. **Misma definición de gasto** que el resto de la app: solo gastos, sin ajustes de saldo (categorías de sistema) ni transferencias; los pagos de tarjeta son transferencias y no cuentan dos veces.
6. **Tono:** mensajes neutros y descriptivos ("Gastaste S/ 120 menos que la semana anterior", "Gastaste S/ 40 más"). Sin colores de alarma por gastar más, sin "mal" ni "excediste".
7. **Presupuestos:** no se incluyen en esta versión (ya tienen su sección). Se puede añadir después.

## Alcance

- Incluye:
  - Función pura `weekRange(date)` y `weekComparisonRanges(weekStart, now)` (lunes a domingo, comparación hasta el mismo día), en `src/lib/dates.ts`.
  - Servicio `createWeeklySummaryService(db)` con una instancia por defecto y `summary(userId, weekStart, now)` que devuelve:
    - gasto total de la semana y de la anterior (hasta el mismo día), diferencia y porcentaje (`null` si la anterior es 0);
    - ingresos de la semana y resultado neto;
    - categorías con más gasto de la semana (top 3 y "Otras", reutilizando `groupTopCategories`);
    - gasto por día (7 valores, con 0 en los días sin gasto);
    - compras evitadas de la semana (cantidad e importe, solo estado `evitada`) y pospuestas aparte.
  - Acción fina con Zod (`weekStart` como fecha `YYYY-MM-DD` que sea lunes) y `requireUserId()` primero.
  - Hook `useWeeklySummary(weekStart)` con TanStack Query (clave centralizada, refresca al guardar un movimiento o una compra evitada) y hook del selector de semana.
  - Página `/weekly` con: selector de semana, tarjeta de gasto con comparación, resultado neto, barras por día (SVG propio con la misma estética que la gráfica del Inicio y tabla alternativa), categorías con más gasto, compras evitadas, estados de carga, error con "Reintentar" y vacío ("Aún no registras gastos esta semana").
  - Tarjeta de enlace en Inicio ("Resumen de la semana", con el gasto y la comparación) y entrada en Ajustes; `metadata`, `loading.tsx`, `error.tsx` y `robots` (regla F6).
  - Constantes de textos y límites en `constants/` (reglas E6 y F5).
- No incluye:
  - Notificaciones, correos, recordatorios ni envío automático.
  - Historial guardado del dinero disponible (spec aparte si se quiere).
  - Presupuestos, metas ni objetivos por semana.
  - Exportar o compartir el resumen.

## Reglas

- Montos en céntimos y `formatPen`; fechas `YYYY-MM-DD` en America/Lima con `now` inyectable.
- `userId` solo de Clerk; todas las consultas del servicio filtran por `userId` (regla A3).
- Las consultas viven solo en el servicio; la acción no tiene lógica; los componentes solo renderizan y la lógica va en hooks (reglas A1, A2, D1, D2).
- Porcentaje de variación: `null` y se muestra "—" cuando la semana anterior es 0.
- Colores con tokens: `primary` para la semana actual y `muted-foreground` para la anterior; la información también va en texto, no solo en color; la gráfica tiene `role="img"` con descripción y tabla alternativa.
- Sin librerías nuevas.

## Archivos (previstos)

- `src/lib/dates.ts` (+ tests) para las semanas.
- `src/modules/weekly-summary/`: `types/`, `schemas/`, `constants/`, `services/weekly-summary.service.ts`, `actions/`, `hooks/` (`use-weekly-summary`, `use-week-selector`), `components/` (`weekly-page`, `weekly-spending-card`, `weekly-days-chart`, `weekly-categories`, `weekly-avoided`, `weekly-home-card`), `weekly-math.ts`.
- `src/app/(app)/weekly/{page,loading,error}.tsx`, `src/app/robots.ts`, `src/lib/query-keys.ts`.
- `src/modules/dashboard/components/dashboard-page.tsx` (monta la tarjeta), `src/modules/settings/settings-items.ts` y `src/modules/shell/nav-items.ts` (`matches` de Ajustes).
- `docs/BRIEF.md` (estado y nota sobre el dinero disponible).

## Criterios de aceptación

- AC1: la página muestra el rango de la semana en texto y permite ir a semanas anteriores; no permite ir al futuro.
- AC2: el gasto de la semana en curso se compara con la anterior hasta el mismo día; una semana pasada, completa contra completa.
- AC3: ajustes de saldo y transferencias (incluidos pagos de tarjeta) no entran en ningún total.
- AC4: las categorías con más gasto suman el total de la semana (top 3 más "Otras").
- AC5: el resultado neto es ingresos menos gastos de la semana y lleva el texto "No incluye ajustes de saldo ni transferencias".
- AC6: las compras evitadas cuentan solo las de estado `evitada`; las pospuestas aparecen aparte; ninguna cambia saldos.
- AC7: con porcentaje indefinido (semana anterior en 0) se muestra "—".
- AC8: los mensajes son neutros: no hay colores ni palabras de alarma por gastar más.
- AC9: se ve bien a 360, 768 y 1280 px, en claro y oscuro, sin scroll horizontal; estados de carga, error con "Reintentar" y vacío; la gráfica tiene alternativa en tabla.
- AC10: un usuario no ve datos de otro (aislamiento por `userId`).
- AC11: `npm run lint`, `npm run test` y `npm run build` pasan; el test de protección de acciones incluye la acción nueva.

## Tests requeridos

- `weekRange` y `weekComparisonRanges`: lunes a domingo, semana en curso a mitad de semana, semana que cruza de mes y de año, domingo como último día, zona horaria de Lima.
- Matemática semanal: diferencia y porcentaje, anterior en 0, series de 7 días con ceros, top 3 más "Otras".
- Servicio con PGlite y migraciones reales: exclusión de ajustes y transferencias, ingresos y neto, categorías, evitadas contra pospuestas, aislamiento por `userId`, límites de la semana (domingo 23:59 y lunes).
- Acción: `weekStart` que no sea lunes o fecha inválida se rechaza; sin sesión se rechaza.
- Componentes: página con datos, vacía, cargando y con error con reintento; selector de semana (deshabilita "siguiente" en la semana actual); tarjeta de Inicio.
- Prueba en vivo en Neon con usuario temporal (datos borrados después).

## Orden de implementación

1. Funciones de fechas y matemática semanal con sus tests.
2. Servicio y acción con tests (PGlite) y prueba en vivo.
3. Hooks y componentes de la página `/weekly`.
4. Tarjeta en Inicio, enlace en Ajustes y rutas (`metadata`, carga, error, `robots`).
5. Lint, tests, build y verificación visual a 360, 768 y 1280 px.

## Pendiente (no implementar)

- Historial del dinero disponible (fotos diarias) para mostrar su evolución real.
- Resumen mensual equivalente (el Inicio ya muestra la evolución del mes).
- Presupuestos dentro del resumen semanal.

Esta spec no se implementa hasta que se apruebe.

## Notas de implementación

- Sin migración. Servicio `createWeeklySummaryService(db)` de solo lectura (cuatro consultas: gasto por día de ambas semanas, categorías, ingresos y compras evitadas) y acción `weeklySummaryAction`.
- Semanas de lunes a domingo en Lima: `weekStartOf` e `isMonday` en `src/lib/dates.ts`; `weekComparisonRanges` en `weekly-math.ts`. Una semana futura se rechaza.
- Las categorías usan `groupTopCategories` (se muestran las 3 mayores y "Otros"; con 4 o menos se muestran todas).
- Gráfica de barras SVG propia (semana actual `chart-1`, anterior `muted-foreground`) con tabla alternativa "Ver datos por día".
- El resultado neto lleva un globo de información con "No incluye ajustes de saldo ni transferencias." (spec 018d).
- Consulta bajo `transactionsKey`: guardar o editar un movimiento la refresca. Las compras evitadas nuevas se ven al volver a abrir la página.
- Tarjeta "Resumen de la semana" en Inicio y entrada "Resumen semanal" en Ajustes.
- Probada en vivo en Neon con un usuario temporal (borrado).

## Ajuste posterior (diciembre 2026)

- "Ir a esta semana" pasó del selector de semana al recuadro "Gastado" (solo aparece al ver una semana pasada), porque ocupaba espacio y tapaba las fechas.
- La tarjeta "Resumen de la semana" de Inicio lleva "Ver resumen semanal" como botón a todo el ancho debajo de las cifras, en vez de un enlace en la esquina.
