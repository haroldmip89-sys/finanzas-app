# Registro resumido del día por cuenta

Estado: hecha (falta aplicar la migración 0006 a Neon y la prueba en vivo)

## Objetivo

Registrar de una vez varios gastos e ingresos del mismo día, repartidos entre cuentas, sin abrir y guardar un formulario por cada movimiento (parte de la spec 018, dividida en 018a, 018b y 018c). Es una opción **adicional**: el registro individual y "Guardar y agregar otro" no cambian.

Cada importe se escribe directamente en una fila de categoría y todo se guarda con **un solo botón, en una operación atómica**, sin posibilidad de duplicar dinero.

Referencias: spec 018 original (reemplazada), 004, 008, 010c; `docs/refactor-nextjs-neon.md`.

## Cómo funciona

1. Nueva opción **"Resumen del día"** en el menú "+" (junto a gasto, ingreso, transferencia y, si está activa, "Evaluar una compra"). Abre una hoja inferior (diálogo desde 640 px).
2. **Fecha única** para todo el resumen (hoy en America/Lima por defecto).
3. **Pestañas por cuenta** (las cuentas activas reales del usuario), desplazables si son muchas. En cada pestaña, primero **Gastos** y debajo **Ingresos**.
4. Cada sección muestra **las 4 categorías más usadas** de ese tipo (las de `listFrequentCategoriesAction`, últimos 90 días) como filas con su icono, su nombre y un campo de importe; "Ver todas" despliega el resto. Sin historial, se usa el orden estable de las categorías.
5. Los importes de cada pestaña se conservan al cambiar de pestaña. Vacío o 0 no genera movimiento.
6. **Resumen siempre visible** (todas las cuentas): total de gastos, total de ingresos y balance neto.
7. **Guardar resumen**: crea una transacción ordinaria por cada fila con importe. Con importes inválidos o sin ninguno, el botón se deshabilita con un aviso claro. Si falla, se conserva todo lo escrito.

## Decisiones (acordadas)

1. **Sin duplicados (opción A):** tabla pequeña `entry_batches` con clave única (`user_id`, `idempotency_key`). El cliente genera una clave al abrir el resumen; el servicio la inserta **dentro de la misma transacción** que los movimientos. Un reintento con la misma clave no duplica nada y responde como si hubiera guardado. Migración 0006, aditiva, que se aplica a Neon solo con tu OK.
2. **Atómico en el servidor:** un servicio transaccional (`db.transaction`) valida todo el lote y lo guarda o lo rechaza entero. No se llama a la acción individual varias veces desde el cliente.
3. **Validación del lote en bloque:** cuentas y categorías se consultan una sola vez (propiedad del usuario, no archivadas, tipo de categoría igual al del movimiento, ni de sistema), importes enteros positivos, fecha válida y **máximo 100 filas** por envío.
4. **Reglas financieras sin cambios:** cada fila es una transacción independiente (no hay movimiento neto); los gastos afectan presupuestos como siempre; los ingresos no suben límites; no se crean transferencias ni ajustes.
5. **La compra consciente (010c) no interviene** en el resumen: es un registro de lo ya hecho.
6. **Sin identificador de lote en las transacciones**: la tabla `entry_batches` solo evita duplicados; los movimientos siguen siendo independientes.

## Alcance

- Incluye:
  - Tabla `entry_batches` y **migración 0006** (aditiva): `user_id`, `idempotency_key` (uuid), `created_at`, clave primaria (`user_id`, `idempotency_key`).
  - Servicio `createBatch`, acción `createEntryBatchAction` (con `requireUserId()` y Zod), esquema del lote.
  - Estado del formulario en un hook (importes por cuenta y categoría, totales, validación), componentes de la hoja con pestañas y filas, opción en el menú "+".
  - Invalidación de transacciones, cuentas, presupuestos y compras evitadas relacionadas (claves `transactions`, `accounts`, `budgets`), de modo que saldos, Inicio, movimientos y presupuestos se refresquen.
  - Textos fijos en constantes del módulo (regla F5).
- No incluye:
  - Transferencias ni ajustes desde el resumen, categorías nuevas, ni editar o deshacer un lote ya guardado (cada movimiento se edita o elimina como cualquier otro).
  - Notas por fila (se mantiene fuera para ir rápido; el registro individual sigue teniendo comentario).
  - La renovación visual (spec 018c).

## Reglas

- Importes en céntimos enteros; los totales se calculan con enteros, nunca con decimales flotantes.
- `userId` solo de Clerk; nunca se acepta un `userId`, cuenta o categoría sin comprobar su propiedad en el servidor.
- Sin filas con importe, el envío se rechaza (`VALIDATION`) y no consume la clave.
- Un reintento con la misma clave tras un éxito devuelve el mismo resultado sin crear movimientos; con una clave nueva se trata como un lote nuevo.
- Respuesta del servicio: cuántos movimientos se crearon y el total de gastos e ingresos.

## Archivos (previstos)

- `src/db/schema/entry-batches.table.ts`, `index.ts` y `drizzle/0006_*.sql` (se aplica con tu OK).
- `src/modules/daily-summary/` (nuevo): `schemas/`, `services/entry-batch.service.ts`, `actions/`, `hooks/` (formulario y mutación), `components/` (hoja, pestañas de cuenta, fila de categoría, resumen y pie), `constants/`.
- `src/modules/quick-add/` (opción nueva del menú "+" y montaje de la hoja).
- `src/lib/query-keys.ts` si hace falta una clave compartida.
- `docs/BRIEF.md`.

## Criterios de aceptación

- AC1: existe "Resumen del día" en el menú "+" sin quitar los registros individuales.
- AC2: se muestran pestañas con las cuentas activas; los importes se conservan al cambiar de pestaña; cada cuenta muestra primero Gastos y luego Ingresos.
- AC3: cada sección muestra las 4 categorías más usadas del tipo y "Ver todas" despliega las demás; los importes se escriben directo en la fila.
- AC4: el resumen (gastos, ingresos, balance neto) cuenta todas las cuentas y se actualiza al escribir.
- AC5: "Guardar resumen" crea una transacción ordinaria por cada importe mayor que cero; filas vacías o en 0 no crean nada.
- AC6: si alguna fila es inválida o falla algo, no queda guardado ningún movimiento y los importes escritos se conservan.
- AC7: un doble clic o un reintento con la misma clave no duplica movimientos.
- AC8: los gastos afectan los presupuestos de su categoría; los ingresos no suben límites; no se crean transferencias ni ajustes.
- AC9: no se puede usar una cuenta o categoría de otro usuario, archivada, de sistema o de tipo distinto.
- AC10: tras guardar se refrescan saldos, movimientos, presupuestos e Inicio, y se confirma con un aviso.
- AC11: se ve bien a 360, 768 y 1280 px, en claro y oscuro, con teclado numérico decimal, objetivos de 44 px y el botón de guardar visible sin tapar filas.
- AC12: `npm run lint`, `npm run test` y `npm run build` pasan; los tests existentes no cambian de comportamiento.

## Tests requeridos

- Esquema del lote: importes, fecha, máximo de filas, clave de idempotencia.
- Servicio con PGlite y migraciones reales: varias cuentas y categorías, atomicidad (una fila inválida revierte todo), cuenta o categoría ajena, archivada, de sistema o de tipo distinto, reintento con la misma clave (no duplica), clave nueva, límite de filas, efecto en presupuestos y saldos, aislamiento por `userId`.
- Restricciones de base: clave única y propiedad.
- Hook del formulario: totales, filas vacías o en 0, conservar importes entre pestañas y tras un error, deshabilitar sin importes, clave estable por apertura.
- Componentes: pestañas, "Ver todas", resumen, estados de error y de guardado.
- Prueba en vivo en Neon con usuario temporal (datos borrados), tras aplicar la migración.

## Orden de implementación

1. Esquema, migración 0006 y restricciones (pido tu OK antes de aplicarla).
2. Servicio transaccional con sus tests.
3. Acción, hook y mutación (con invalidaciones).
4. Hoja con pestañas, filas y resumen; opción del menú "+".
5. Lint, tests, build, prueba en vivo y verificación visual.

## Notas de implementación

- Migración `drizzle/0006_magenta_firelord.sql` (tabla `entry_batches`, clave primaria `user_id` + `idempotency_key`). **Pendiente de aplicar a Neon**: hasta entonces guardar un resumen falla (el resto de la app no se afecta). Los tests de migraciones y de restricciones ya cubren la tabla.
- El servicio reclama la clave primero con `ON CONFLICT DO NOTHING` y, solo si es nueva, valida en bloque (cuentas y categorías en una consulta cada una) e inserta todas las transacciones, todo dentro de una única `db.transaction`. Si algo falla, también se deshace la clave y el mismo resumen se puede corregir y guardar.
- En el cliente, la clave está atada al contenido: reintentar **el mismo contenido** reutiliza la clave (un reintento tras una respuesta perdida no duplica); si cambias algún importe o la fecha, se genera una clave nueva.
- Las categorías destacadas salen del orden de `listFrequentCategoriesAction` (más usadas) y el resto va por nombre; las categorías de sistema no aparecen.
- La hoja es un diálogo en rejilla: los hijos necesitan `min-w-0` o la lista de pestañas la ensancha (se vio en el navegador a 360 px y se corrigió). Pie fijo con totales y botón que respeta el área segura.
- Textos fijos en `constants/` (reglas E6 y F5); invalidación de `transactions`, `accounts` y `budgets` al guardar.
- Verificado en navegador con página temporal (borrada) a 360 px: pestañas desplazables, filas, totales y pie. La escritura de importes y el guardado los cubren los tests; no se probó contra Neon porque la migración no está aplicada.
