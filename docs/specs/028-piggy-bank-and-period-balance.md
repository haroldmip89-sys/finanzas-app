# Alcancía y cierre del período (028a)

Estado: hecha (migración 0013 sin aplicar a Neon; falta tu revisión con sesión)

**Relacionado:** `docs/GLOSSARY.md`, `docs/BRIEF.md`, specs 005, 007, 009a, 019, 026 y 027, `docs/refactor-nextjs-neon.md`.

> Esta spec reemplaza a la primera versión de la 028 (hecha en otra sesión). Lo que allí se llamaba **Opción C** aquí se llama **modo B**: no existía ninguna opción B, así que se renombró. Se **parte en dos**: esta es la **028a** (Alcancía, cierre del período y bandeja). La integración con las metas de ahorro (sección 8 de la versión anterior) pasa a una spec aparte, la **028b**, que se escribe después.

## Objetivo

Que cada persona pueda **apartar dinero real en una cuenta Alcancía** y, si quiere, **llevar el historial de cierres de cada período**, sin confundir el balance del período, los presupuestos, los saldos y el ahorro. Todo es **opcional y elegible por configuración**, para que cada persona use el modo que le resulte más claro:

| Modo | Qué es | Qué se activa |
|---|---|---|
| **Apagado** (por defecto) | No hay Alcancía ni cierres | Nada |
| **A · Alcancía simple** | Una cuenta real marcada como Alcancía y un botón **Reservar** que hace una transferencia real | "Usar Alcancía" |
| **B · Alcancía con historial** | Lo de la A, más el cierre de cada período, el historial y la campana de avisos | "Usar Alcancía" + "Guardar el historial de cierres" |
| **Solo historial** | El cierre muestra el resumen del balance, sin ofrecer transferir | "Guardar el historial de cierres" |

El modo no es un campo: sale de dos interruptores independientes. Así se puede cambiar de A a B, o al revés, sin migrar datos ni rehacer nada. El usuario del proyecto usará la B y otra persona la A, para comparar cuál es más entendible y flexible.

## Decisiones (todas con la recomendación aceptada por el usuario)

1. **Se parte en 028a y 028b.** Las metas respaldadas por la Alcancía (asignaciones, gasto con dinero de una meta, migración de aportes y retiros) quedan fuera y no se tocan aquí; la spec 019 sigue igual.
2. **No hay saldo virtual.** El saldo de la Alcancía es el saldo real de la cuenta elegida. Reservar es una **transferencia real** de una cuenta de origen a la Alcancía; no cuenta como ingreso ni gasto ni cambia el balance del período.
3. **La validación de saldo es solo para reservar** (botón Reservar y cierre), no para todas las transferencias: el origen debe ser una cuenta elegible con saldo real mayor o igual al importe. Las demás transferencias se comportan como hoy.
4. **La transferencia ligada a un cierre no se edita ni se borra desde Transferencias.** Sale un mensaje claro. Para revertirla hay que **deshacer el cierre** (confirmación): se borra la transferencia y el cierre queda marcado como revertido, sin borrarse del historial. Las reservas hechas con el botón Reservar son transferencias normales, editables como cualquier otra.
5. **Varios períodos sin cerrar:** se cierran **uno a uno, del más antiguo**, y la reserva no es obligatoria (se puede "cerrar sin reservar"). Solo hay períodos pendientes **desde que se activó el historial**: no se rellena el pasado.
6. **La campana ocupa el lugar del botón de tema, que pasa a Ajustes.** El botón claro/oscuro sale de la barra superior del móvil y del pie de la barra lateral de escritorio y se mueve a Ajustes (una tarjeta "Apariencia" con el mismo control; la bienvenida y el inicio de sesión lo conservan). En ese lugar va la campana, junto al botón de la cuenta, en móvil y en escritorio. Solo aparece con "Guardar el historial de cierres" activo; sin él, el lugar queda libre.
7. **La Alcancía queda fuera del dinero disponible:** al designar la cuenta se apaga "Incluir en dinero disponible" y no se puede volver a encender mientras sea la Alcancía (el formulario de la cuenta lo explica).
8. **"Disponible sin reservar" se calcula, no se guarda:** es el balance positivo menos lo reservado. Es una explicación histórica, no un saldo ni una cuenta.
9. **Solo historial** (sin Alcancía): el cierre muestra el resumen y se guarda, sin ofrecer transferir.
10. **Las metas quedan para la 028b.**

## Reglas de la Alcancía

- La cuenta debe ser **líquida** (no tarjeta de crédito), **activa** (no archivada) y propia. Cuenta dentro del límite de 8 cuentas.
- Mientras la función esté activa, esa cuenta **no se puede archivar ni eliminar**.
- **Cambiar la cuenta Alcancía** es una acción explícita con confirmación; no reescribe transferencias ni cierres anteriores.
- **Desactivar** la función no borra, retira ni mueve dinero: la cuenta conserva su saldo y sus movimientos, y la cuenta vuelve a ser una cuenta normal (el interruptor "Incluir en dinero disponible" se libera).
- **Reservar:** elegir cuenta de origen (elegible, distinta de la Alcancía) e importe mayor que 0; no puede superar el saldo real del origen. Crea una transferencia con la fecha de hoy.

## Cierre del período (modo B y Solo historial)

- Un **período pendiente** es el que terminó y aún no tiene cierre. Se detecta al abrir la app (no hay tareas programadas). Comienza el día siguiente al último cierre (o en el período que contiene la fecha de activación) y termina según el día de inicio configurado (spec 027); así los cierres nunca se solapan, aunque se cambie el día de inicio.
- El resultado se **calcula en el servidor** con los mismos totales que la tarjeta Balance del período (ingresos menos gastos ordinarios; sin ajustes de saldo ni transferencias). Nunca se confía en importes del cliente.
- Al abrir un cierre pendiente se muestra: ingresos, gastos, **balance del período** y, si hay Alcancía y el balance es positivo, el importe a reservar y el origen. Confirmar es explícito; nunca hay transferencias automáticas.
- Con balance **cero o negativo** se muestra el resultado y se guarda el cierre si la persona lo confirma, sin ofrecer reservar. Un déficit no se descuenta de la Alcancía: si se usan ahorros, se registra el movimiento real.
- El importe reservado no puede superar el balance positivo ni el saldo real del origen. No se infiere liquidez desde el balance.
- **Idempotente:** un cierre por período y por persona (restricción única); reintentar no duplica la transferencia. Transferencia y cierre se guardan en **una sola transacción**.
- **Auditable:** el cierre guarda el rango, ingresos, gastos, balance, importe reservado, cuentas de origen y Alcancía, el día de inicio usado y la transferencia ligada. Deshacer lo marca como revertido, no lo borra.

## Historial y avisos (modo B y Solo historial)

- **Campana** con un punto discreto cuando hay un aviso nuevo sin revisar. Abre una lista corta de los avisos de cierre; cada uno abre su detalle y se marca como visto.
- **Los avisos se pueden eliminar desde la campana** (uno a uno, con una X, o "Eliminar todos"). Eliminar un aviso **solo lo quita de la campana**: el cierre, la transferencia y la fila del historial **no se tocan** (el historial es el registro auditable y se conserva). El texto lo dice claro ("Quitar de la campana"). No hay tabla de notificaciones aparte: el aviso sale de los cierres que no se han eliminado de la campana.
- **Página "Historial de cierres"** (`/closings`, enlazada desde Ajustes y desde la campana; muestra **todos** los cierres, también los quitados de la campana): tabla con período, balance, ahorrado y sin reservar, y totales (balance positivo generado, reservado, sin reservar; períodos con déficit).
- Solo se avisa del balance y cierre del período. **Nada** por presupuestos completados, límites de categorías, aportes a metas, movimientos ni notificaciones push.

## Pantallas

- **Ajustes → Alcancía** (`/piggy`): dos interruptores, el selector de la cuenta con su nombre y saldo, y el botón para cambiarla. Al activar "Usar Alcancía" es obligatorio elegir una cuenta.
- **Ahorros → Cuentas:** la Alcancía se distingue (icono y etiqueta) y muestra el botón **Reservar**.
- **Inicio:** una tarjeta discreta "Cierra tu período" cuando hay uno pendiente (modo B y Solo historial).
- **Ajustes → Apariencia:** tarjeta con el botón de tema claro u oscuro, que sale de las barras.
- Cerditos y animación según `docs/design/yupi-brand.md`, sin tapar cifras ni botones.

## Pantallas nuevas y diseño

**Rutas (páginas) nuevas**, cada una con `metadata`, `loading.tsx`, `error.tsx`, entrada en `robots` y enlace en Ajustes (regla F6):

- `/piggy` · **Alcancía** (Ajustes): configuración de los dos interruptores y de la cuenta.
- `/closings` · **Historial de cierres**: tabla con totales.

**Modales y paneles nuevos**, con el estilo de los existentes (hoja inferior en móvil, `DetailDialog` y `ConfirmDialog` cuando encajan):

- **Reservar** (cuenta de origen, importe, fecha de hoy).
- **Cierre del período** (hoja con la barra de totales fija abajo, la misma `StickyTotalsBar`).
- **Detalle del cierre** (`DetailDialog`).
- Confirmaciones: **Deshacer cierre**, **Cambiar la cuenta Alcancía** y **Quitar todos los avisos**.
- **Panel de la campana** (lista corta de avisos con la X para quitar cada uno).

**Tarjetas y piezas nuevas en pantallas que ya existen:** tarjeta "Cierra tu período" en Inicio, tarjeta de la Alcancía con el botón Reservar en Ahorros → Cuentas, tarjeta "Apariencia" en Ajustes y dos entradas nuevas en la lista de Ajustes (Alcancía e Historial de cierres).

**Diseño** (se sigue el de la app, sin inventar otro): tarjetas `rounded-2xl` o `rounded-3xl` con `border-border` y `bg-card`; `fx-card` solo en la tarjeta principal; botones principales con `fx-shine`; solo tokens de color (la Alcancía usa `primary`, el cierre positivo `income` y el déficit con tono neutro, sin rojo ni culpa); objetivos de 44 px y foco visible; textos en constantes.

**El cerdito, siempre pequeño y animado donde cabe** (`docs/design/yupi-brand.md`):

| Lugar | Cerdito |
|---|---|
| Cabecera de `/piggy` y diálogo Reservar | con dinero (`rich`) |
| Cierre del período con balance positivo | celebrando (`celebrating`) |
| Cierre con balance cero o negativo | pensando (`thinking`), en tono calmado |
| Deshacer cierre | preocupado (`worried`) |
| Campana sin avisos e Historial sin cierres | durmiendo (`sleeping`, el estado vacío de siempre) |
| Cabecera de `/closings` | feliz (`happy`) |

**Imagen de la Alcancía (recomendada, no obligatoria):** una **ilustración de alcancía** dibujada en SVG, en el estilo plano con degradados del cerdito y con los colores de la marca, como componente decorativo (`aria-hidden`). Se usa en la cabecera de `/piggy` y en la tarjeta de la Alcancía de Ahorros, con una animación corta de una moneda que cae por la ranura (CSS, desde 40 px, apagada con `prefers-reduced-motion`). Si no entra en esta entrega, se sustituye por el cerdito con dinero sin cambiar nada más.

## Datos (migración 0013, aditiva; se aplica a Neon solo con OK explícito)

- **`user_settings`** (nuevas columnas): `piggy_enabled` (false), `piggy_account_id` (nulo, clave foránea compuesta `(piggy_account_id, user_id)` a `accounts` con `restrict`), `closing_enabled` (false), `closing_enabled_at` (fecha de activación), y `CHECK`: si `piggy_enabled` entonces `piggy_account_id` no es nulo.
- **`period_closings`** (tabla nueva, `user_id` obligatorio, nombres en inglés): `id`, `user_id`, `period_from`, `period_to`, `start_day`, `income_cents`, `expense_cents`, `balance_cents`, `reserved_cents`, `source_account_id`, `piggy_account_id`, `transfer_id` (clave foránea compuesta a `transfers`, `restrict`), `seen_at`, `notification_dismissed_at` (cuándo se quitó el aviso de la campana), `reverted_at`, `created_at`.
  - Única por `(user_id, period_from)` entre los no revertidos (idempotencia).
  - `CHECK`: `period_from <= period_to`; `reserved_cents >= 0`; `reserved_cents <= greatest(balance_cents, 0)`; hay `transfer_id` si y solo si `reserved_cents > 0`.
  - Índice por `(user_id, period_from desc)`.
- Todo en céntimos enteros y por usuario. La migración es compatible hacia atrás: sin los interruptores la app se comporta como hoy.
- Al añadir `period_closings` hay que sumarla a `USER_DATA_TABLES` del borrado de cuenta (spec 026); su test falla si se olvida.

## Fuera de alcance

- Metas respaldadas por la Alcancía (**028b**).
- Transferencias automáticas, intereses, cuentas compartidas, integración bancaria, notificaciones push o por presupuestos.
- Cambiar la fórmula del dinero disponible o los presupuestos mensuales.

## Preguntas antes de aprobar

1. **Refactor de código existente** (regla del proyecto). Esta spec toca dos cosas ya hechas:
   - **Totales de ingresos y gastos:** hoy se calculan dentro de `transactionsService.list`. El cierre necesita la misma cuenta en el servidor. **Recomiendo extraerla** a una función compartida (regla A5) y usarla en ambos sitios, sin cambiar el comportamiento. ¿Se extrae ahora o se deja duplicada?
   - **`user_settings`** ya la escriben el módulo de compra consciente y el del período, y esta spec añade un tercero. Cada uno actualiza solo sus columnas, así que no se pisan. **Recomiendo dejarlo como está** y anotarlo en `docs/pending-fixes.md`. ¿Se consolida ahora o se deja?
2. **Nombre en pantalla:** ¿"Alcancía" para la cuenta y "Reservar" para el botón? (Recomiendo sí; el glosario ya usa esas palabras.)
3. **Aviso en la campana:** ¿un punto discreto o un número? (Recomiendo un punto: no genera presión.)
4. **Botón de tema:** recomiendo moverlo a Ajustes → Apariencia, como pediste. ¿Quieres también que el botón siga visible en alguna otra parte de la app?

## Criterios de aceptación

- AC1: con los dos interruptores apagados (por defecto) la app se comporta exactamente como hoy.
- AC2: "Usar Alcancía" exige elegir una cuenta elegible (no tarjeta, no archivada); no se crea ninguna cuenta ni saldo virtual.
- AC3: Reservar crea una transferencia real que no cambia ingresos, gastos, presupuestos ni el balance del período, y no puede superar el saldo real del origen.
- AC4: la cuenta Alcancía queda fuera del dinero disponible y no se puede archivar ni eliminar mientras esté activa.
- AC5: con el historial activo, un período terminado aparece como pendiente, se cierra con confirmación y el resultado coincide con el balance del período de esa fecha.
- AC6: el importe reservado en un cierre no supera el balance positivo ni el saldo real del origen; con balance cero o negativo no se ofrece reservar.
- AC7: reintentar un cierre no duplica la transferencia (un cierre por período) y cierre y transferencia se guardan juntos o no se guardan.
- AC8: la transferencia de un cierre no se edita ni se borra desde Transferencias; "deshacer cierre" la borra y deja el cierre marcado como revertido.
- AC9: varios períodos pendientes se cierran uno a uno del más antiguo, sin solaparse aunque cambie el día de inicio, y no se rellenan períodos anteriores a la activación.
- AC10: la campana y el historial muestran los cierres y permiten volver a abrir cada detalle; no hay avisos de presupuestos, metas ni movimientos.
- AC10b: un aviso se puede eliminar de la campana (uno o todos) sin borrar el cierre ni su fila del historial; el cierre sigue en `/closings`.
- AC10c: el botón de tema está en Ajustes → Apariencia y ya no está en la barra superior ni en la barra lateral; la campana ocupa su lugar.
- AC11: cada persona usa el modo que elige (A, B o solo historial) sin migrar datos; borrar la cuenta (spec 026) también borra sus cierres.
- AC12: lint, tests y build en verde, y la experiencia comprobada en móvil y escritorio.

## Tests requeridos

- Servicios con PGlite y migraciones reales: ajustes de la Alcancía (reglas de cuenta, `CHECK`), Reservar (saldo, origen elegible, no tarjeta, aislamiento por usuario), cierre (totales, límites, idempotencia, atomicidad, balance cero o negativo), períodos pendientes (varios, cambio del día de inicio, sin pasado), deshacer cierre y bloqueo de la transferencia ligada.
- Acciones: todas exigen sesión (entran en `actions-auth.test.ts`).
- Componentes: página de Alcancía, botón Reservar, diálogo de cierre, campana y su punto, quitar un aviso o todos sin tocar el historial, historial con totales, y la tarjeta Apariencia con el botón de tema (que ya no está en las barras).
- Borrado de cuenta: `USER_DATA_TABLES` cubre `period_closings` (el test existente lo exige).

## Orden de implementación

1. Extraer los totales compartidos (si se aprueba) y `periodRange` de períodos anteriores.
2. Migración 0012 y servicio de ajustes de la Alcancía.
3. Reservar (transferencia validada) y marca de la Alcancía en Cuentas.
4. Cierre de períodos, deshacer cierre y bloqueo de la transferencia ligada.
5. Tarjeta de Inicio, mover el botón de tema a Ajustes, campana, historial y páginas.
6. Tests, lint, build, revisión en móvil y escritorio, y docs (`BRIEF`, `GLOSSARY`).

## Decisiones aprobadas

- Aprobada por el usuario **con todas las recomendaciones** de la sección "Preguntas antes de aprobar":
  1. **Refactor:** se extrae ahora el cálculo de totales de ingresos y gastos a una función compartida (A5); `user_settings` se deja como está (se anota en `docs/pending-fixes.md`).
  2. **Nombres en pantalla:** "Alcancía" para la cuenta y "Reservar" para el botón.
  3. **Campana:** un punto discreto, sin número.
  4. **Botón de tema:** solo en Ajustes → Apariencia (más la bienvenida y el inicio de sesión, que no tienen Ajustes).
- El modo con historial se llama **B** (antes "Opción C").

## Notas de la implementación

- **Solo se puede deshacer el último cierre** (el más reciente que no esté deshecho). Así la línea de tiempo no deja huecos y los períodos pendientes se calculan sin ambigüedad.
- La **llave foránea compuesta** de `period_closings.transfer_id` obligó a añadir una restricción única `(id, user_id)` en `transfers` (en la misma migración, antes de la llave).
- El cálculo de totales de ingresos y gastos se extrajo a `aggregateTransactions` (`transactions/services/transaction-totals.ts`), usada por la lista de movimientos y por el cierre.
- El botón de tema se movió a Ajustes → Apariencia; la campana ocupa su lugar (móvil y escritorio) y solo aparece con el historial activo.
- Spec 030: la campana se ve siempre; sin el historial invita a activarlo (antes, ese lugar quedaba libre).
- El historial de cierres (`/closings`) pasó a ser una pestaña de Movimientos (Transacciones, Transferencias, Cierres) y salió de la lista de Ajustes. La Alcancía se ve en Ahorros → Cuentas; su configuración sigue en Ajustes → Alcancía.
- Cuentas lleva un cerdito feliz en la cabecera.
- La cuenta Alcancía tiene su propia tarjeta dorada en Ahorros → Cuentas (degradado dorado, borde dorado animado, etiqueta "Alcancía" flotando sobre el borde, nombre, tipo, saldo y Reservar) y ya no se repite entre las cuentas normales. Menú: solo Editar y Calibrar saldo.
- La palabra "Estimado" salió de la tarjeta de dinero disponible: queda solo el icono de información con su globo.
- Aviso en Ajustes → Alcancía: si la cuenta elegida recibió ingresos en los últimos 90 días (sin contar ajustes de saldo), sale una nota con el cerdito preocupado: "La Alcancía funciona mejor con una cuenta aparte". Solo avisa, no bloquea. Servicio `incomeAccountIds`.
