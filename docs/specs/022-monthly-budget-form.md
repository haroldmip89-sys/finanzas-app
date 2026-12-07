# Presupuesto del mes de una sola vez

Estado: hecha (falta la revisión del usuario con sesión)

## Objetivo

Hoy un presupuesto se crea categoría por categoría. Esta spec añade un formulario como el del **resumen del día**, pensado para una **persona nueva** (sin historial de movimientos): una lista con las categorías de gasto recomendadas, que son las básicas que trae la app, y una caja de importe en cada una, con el **total** debajo, y un solo botón "Guardar presupuesto". Se reutilizan las piezas del resumen del día en vez de copiarlas.

Referencias: specs 008 (presupuestos), 018b (resumen del día), 021 (primeros pasos), `docs/refactor-nextjs-neon.md`.

## Decisiones (con mi recomendación)

1. **Un diálogo "Presupuesto del mes"** (hoja inferior en móvil, como el resumen del día). En Presupuestos pasa a ser el botón principal; "Nuevo presupuesto" por categoría se conserva en el menú de cada tarjeta ("Editar") y en "Presupuestar" de lo no presupuestado.
2. **Categorías recomendadas = las básicas de la app**, en el orden en que vienen (Alimentación, Transporte, Vivienda…), y después las que la persona haya creado, por nombre. **No se usan las "más usadas"**: quien empieza no tiene movimientos todavía, así que no se consulta el historial. Se muestran todas las de gasto, sin "Ver todas" (son pocas). **No se sugieren importes**: las cajas empiezan vacías para no inventar cifras.
3. **Importes ya puestos:** si el mes ya tiene presupuestos, sus cajas salen **rellenas** con el importe actual, así el mismo formulario sirve para ajustarlos todos de una vez.
4. **Vacío = sin cambios:** una caja vacía no crea ni borra nada. Para quitar un presupuesto sigue el menú de su tarjeta ("Eliminar"), que pide confirmación.
5. **Total debajo:** "Total presupuestado" (suma de todas las cajas con importe) y cuántas categorías tienen presupuesto, en la barra inferior fija, como el total del resumen del día.
6. **Guardado atómico:** un solo servicio guarda todo el formulario en una transacción: crea los que faltan y actualiza los que existen (único por usuario, categoría y mes). Si algo falla, no se guarda nada. Repetir el guardado da el mismo resultado, sin duplicados.
7. **Mes:** el del selector de la página (por defecto el actual).
8. **Primeros pasos:** el botón del paso "Asigna tu presupuesto del mes" lleva a Presupuestos, donde el botón principal abre este formulario.

## Alcance

- Incluye:
  - Componentes compartidos sacados del resumen del día: la fila `CategoryAmountRow` y la barra inferior fija de totales (`StickyTotalsBar`) pasan a `src/components/shared`. El resumen del día pasa a usarlos sin cambiar su comportamiento ni sus tests.
  - Esquema `budgetsBulkSchema` (mes, hasta N categorías, importes enteros en céntimos mayores que 0), servicio `saveMany(userId, input)` con `db.transaction` y `ON CONFLICT DO UPDATE`, acción fina con `requireUserId()` primero, hook del formulario y diálogo.
  - Botón "Presupuesto del mes" en Presupuestos (con el brillo de los botones "Nuevo"), estados de carga, error y sin categorías, y tests.
- No incluye: sugerir importes, copiar de otro mes (ya existe), borrar presupuestos desde el formulario, ni cambios de base de datos (no hay migración).

## Reglas

- Importes en céntimos enteros; las cajas aceptan solo dígitos y hasta 2 decimales (`MoneyInput`).
- `userId` solo de Clerk; el servicio filtra por `userId` y comprueba cada categoría con `assertExpenseCategory` (propia, de gasto, activa).
- Textos y límites en `constants/`; colores con tokens; objetivos táctiles de 44 px.
- Un presupuesto con importe 0 no existe: una caja en 0 cuenta como vacía.

## Archivos (previstos)

- `src/components/shared/category-amount-row.tsx` y `sticky-totals-bar.tsx` (movidos desde el resumen del día, con tests).
- `src/modules/daily-summary/` (usa lo compartido).
- `src/modules/budgets/`: `schemas/budgets-bulk.schema.ts`, `services/budgets.service.ts` (`saveMany`), `actions/budgets.actions.ts`, `hooks/use-budgets-bulk-form.ts`, `components/budgets-bulk-dialog.tsx`, `constants/`, y el botón en `budgets-page.tsx`.
- `docs/BRIEF.md`.

## Criterios de aceptación

- AC1: el diálogo lista todas las categorías de gasto, las básicas primero en su orden y luego las propias, con una caja de importe en cada una; no consulta los movimientos.
- AC2: las cajas salen rellenas con los presupuestos que ya existen en el mes; las demás, vacías.
- AC3: el total debajo suma lo escrito al instante y muestra cuántas categorías tienen presupuesto.
- AC4: guardar crea los presupuestos nuevos y actualiza los existentes en una sola transacción; una caja vacía no cambia nada; repetir el guardado no duplica.
- AC5: no se aceptan categorías de ingreso, de sistema, archivadas ni de otro usuario, ni importes inválidos; si una falla no se guarda ninguna.
- AC6: el resumen del día sigue funcionando igual con las piezas compartidas.
- AC7: se ve bien a 360, 768 y 1280 px, en claro y oscuro, con la barra de totales fija y sin scroll horizontal.
- AC8: `npm run lint`, `npm run test` y `npm run build` pasan.

## Tests requeridos

- Esquema: importes, mes, límite de categorías y duplicados.
- Servicio con PGlite y migraciones reales: crea, actualiza, deja intacto lo vacío, atomicidad ante una categoría inválida, aislamiento por `userId` y repetición idempotente.
- Componentes compartidos y resumen del día (sin cambios de comportamiento).
- Orden de las categorías (básicas en su orden y luego propias por nombre).
- Diálogo: filas, relleno de lo existente, total y guardado; carga, error y estado sin categorías.
- Prueba en vivo en Neon con un usuario temporal (datos borrados después).

## Decisiones aprobadas

1. El diálogo como botón principal de Presupuestos, con la edición por categoría en el menú.
2. Cajas vacías, sin sugerir importes; categorías recomendadas = las básicas (enfoque de persona nueva, sin "más usadas").
3. Vacío significa "sin cambios"; borrar sigue por el menú.
