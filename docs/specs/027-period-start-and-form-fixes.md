# Día de inicio del período y ajustes de formularios

Estado: hecha (migración 0010 aplicada; falta tu revisión con sesión)

## Objetivo

Seis cambios pedidos por el usuario, en una sola spec:

1. **Día de inicio del período:** cada persona elige desde qué día empieza su período (por ejemplo el día de cobro), y **solo la tarjeta Balance del período** se calcula desde ahí, para que no quede en negativo mientras llega el sueldo. Nada más en la app depende de ese día.
2. **Resumen del día:** selector de cuenta en violeta y un recordatorio si ya hay movimientos ese día.
3. **Saldos negativos con casilla** en Calibrar saldo y en Nueva cuenta, manteniendo el teclado numérico.
4. **Nueva cuenta:** el tipo "Tarjeta" pasa a "Tarjeta de crédito".
5. **Límite de meses de los presupuestos:** desde enero 2026 hasta 5 meses hacia adelante.
6. **Barra de totales** de los formularios de hoja (Presupuesto del mes y Resumen del día): sin hueco por debajo y con sombra violeta arriba.

Referencias: specs 009a (dinero disponible), 018b (resumen del día), 022 (presupuesto del mes), 007 (calibración), `docs/refactor-nextjs-neon.md`.

## 1. Día de inicio del período

### Decisiones (con mi recomendación)

1. **Ajuste por persona:** `period_start_day` en `user_settings` (regla B5: lo que cada usuario puede cambiar se guarda ahí). Entero de **1 a 28** (hasta 28 para que exista en todos los meses), **por defecto 1**: con el valor por defecto todo se comporta como hoy (mes calendario).
2. **Dónde se cambia:** nueva opción en Ajustes, **"Período del balance"** (ruta `/period`), con un selector del día y una frase de ejemplo: "Tu período va del 28 de cada mes al 27 del siguiente". Entra en Ajustes antes de Preguntas frecuentes.
3. **Cálculo:** una función pura `periodRange(now, startDay)` en `src/lib/dates.ts`. Si hoy es el día de inicio o posterior, el período va del día de inicio de este mes al día anterior al inicio del mes siguiente; si es anterior, del día de inicio del mes pasado al día anterior al de este mes. Con día 1 es el mes calendario.
4. **La tarjeta es independiente de los filtros (decidido por el usuario):** el Balance del período **siempre** muestra el período configurado, aunque se filtre la lista de Movimientos. Tiene su propia consulta de totales (ingresos y gastos del rango del período, sin ajustes de saldo), con su acción fina, hook y clave de consulta, y se refresca cuando se guarda, edita o borra un movimiento. **La lista de Movimientos y Transferencias no cambia:** su período por defecto sigue siendo el mes calendario y sus filtros siguen funcionando igual.
5. **Título e información:** "Balance del mes" vuelve a **"Balance del período"** (también en el ejemplo de la página de bienvenida). **Al pie de la tarjeta, dentro de ella**, una línea con el rango, por ejemplo **"28 dic a 27 ene"** (con día 1: "1 dic a 31 dic"). El icono de información dice: "Tu período empieza el día 28 de cada mes (cámbialo en Ajustes). Los ajustes de saldo no se cuentan en estos totales." Con día 1: "Tu período es el mes calendario...".
6. **FAQ:** pregunta nueva "¿Por qué mi balance es del período y no del mes?" que explica el día de inicio y para qué sirve (cobrar a fin de mes). Va en la migración de esta spec.
7. **Migración `0010`** aditiva (columna nueva con `CHECK` de 1 a 28 y la pregunta nueva); **se aplica a Neon solo con tu OK explícito**.

### ¿Afecta a otros gráficos? (respuesta a tu pregunta)

**Solo cambia la tarjeta Balance del período.** Todo lo demás sigue por mes calendario, sin tocarlo: lista de Movimientos y Transferencias, presupuestos, "Gastos del mes" y "Evolución del gasto" de Inicio, dinero disponible, metas, compras evitadas y resumen semanal. Así nadie ve comparaciones mezcladas ("presupuesto de diciembre" frente a un período 28 dic a 27 ene).

## 2. Resumen del día

1. **Selector de cuenta:** la cuenta seleccionada se pinta de **violeta de la marca** (fondo `primary` y texto `primary-foreground`) y las demás quedan en tono neutro, para que se distinga. Se pone con clases en este uso, sin tocar el componente `Tabs` compartido (regla D10).
2. **Recordatorio:** debajo del selector de fecha, una frase corta si ya hay movimientos en el día elegido: "Ya registraste 3 movimientos este día. Revísalos para no repetir gastos." (con "hoy" si es hoy). Si no hay, no se muestra nada. Cuenta los movimientos del día de **todas las cuentas** (sin contar ajustes de saldo) y se actualiza al cambiar de día.
3. Un hook nuevo consulta los movimientos de ese día con las acciones y claves que ya existen; sin acción nueva si la actual sirve.

## 3. Saldos negativos con casilla

1. **Calibrar saldo:** el campo sigue siendo numérico (teclado de números); se quita la indicación "Usa -" y se añade la casilla **"Saldo negativo"**. El signo sale de la casilla.
2. **Nueva cuenta:** igual, con el texto que corresponda al tipo: en cuentas normales **"Saldo negativo"**; en tarjeta de crédito, **"Tengo saldo a favor"** (el importe es lo que debes en positivo; con saldo a favor se guarda en negativo, como hoy).
3. **Tipo:** "Tarjeta" pasa a **"Tarjeta de crédito"** en el formulario, la lista y los textos.
4. El valor que se guarda no cambia (céntimos con signo): no hay migración de datos. Al editar una cuenta con saldo negativo, la casilla aparece marcada y el campo muestra el importe sin signo.

## 4. Límite de meses de los presupuestos

1. **Rango permitido para crear o cambiar presupuestos:** desde **enero 2026** (`BUDGET_MIN_MONTH`) hasta **5 meses después del mes actual** (`BUDGET_MAX_MONTHS_AHEAD`). Con la fecha de hoy (diciembre 2026) el último mes sería mayo 2027.
2. **Servidor:** el esquema y el servicio rechazan fuera del rango (crear, editar, guardar el mes entero y copiar del mes anterior), con un mensaje claro ("Solo puedes presupuestar desde enero 2026 hasta mayo 2027"). La hora actual es inyectable. Borrar un presupuesto sigue permitido y ver meses fuera del rango no rompe nada.
3. **Pantalla:** las flechas del selector de mes se deshabilitan en los extremos (`MonthSwitcher` recibe dos props opcionales) y "Copiar del mes anterior" no aparece si el mes anterior queda antes de enero 2026.

## 5. Barra de totales de las hojas

1. Hoy la barra (`StickyTotalsBar`) deja una franja vacía por debajo y se ve pasar el contenido detrás. Pasa a **llegar hasta el borde inferior de la hoja**, con fondo sólido y el área segura del teléfono dentro de la barra, de modo que **no se vea nada detrás**.
2. **Sombra violeta hacia arriba** y borde superior violeta (tokens `primary`, visibles en tema claro y oscuro).
3. Es el mismo componente para Presupuesto del mes y Resumen del día; se comprueba en las dos hojas.

## Alcance

- Incluye: migración `0010`, ajuste `period_start_day` (servicio, esquema, acción, hook, página `/period` con `metadata`, `loading.tsx`, `error.tsx`, `robots` y enlace en Ajustes), `periodRange`, título y texto del balance, consulta propia de totales de la tarjeta (independiente de los filtros) con el rango al pie, FAQ nueva, cambios 2 a 5, tests y docs (`BRIEF`, `yupi-brand`).
- No incluye: aplicar el día de inicio a la lista de Movimientos, Inicio, presupuestos o metas; recordatorios de pago; cambiar datos ya guardados.

## Reglas

- Textos en constantes, lógica en hooks, componentes que solo dibujan (D1, E6, F5); solo tokens de color (F1); objetivos táctiles de 44 px (F4).
- Acciones finas con `requireUserId()` primero; el servicio filtra por `userId` (A1 a A3); fechas con los helpers de `src/lib/dates` y `now` inyectable (A7); dinero en céntimos (A9).
- Servicios con PGlite y migraciones reales (H2).

## Archivos (previstos)

- `drizzle/0010_*.sql`, `src/db/schema/user-settings.table.ts`, `src/lib/dates.ts`.
- `src/modules/period/` (ajuste y página), `src/modules/transactions/` (tarjeta de balance y su consulta de totales), `src/modules/landing/` (ejemplo).
- `src/modules/daily-summary/` (selector, recordatorio), `src/modules/calibration/`, `src/modules/accounts/` (casilla, "Tarjeta de crédito").
- `src/modules/budgets/` (rango), `src/components/shared/month-switcher.tsx`, `src/components/shared/sticky-totals-bar.tsx`.
- `src/modules/settings/settings-items.ts`, `src/app/robots.ts`, `docs/`.

## Criterios de aceptación

- Con día de inicio 28 y hoy 5 de enero, el balance del período suma del 28 de diciembre al 27 de enero, al pie de la tarjeta se lee "28 dic a 27 ene" y el icono de información dice "empieza el día 28". Filtrar la lista de Movimientos no cambia la tarjeta. Con día 1 todo es igual que antes.
- El título dice "Balance del período" en la app y en la bienvenida.
- La cuenta seleccionada del Resumen del día se ve en violeta; con movimientos en el día aparece la frase, y sin ellos no.
- Calibrar y Nueva cuenta usan teclado numérico y una casilla para el signo; al editar una cuenta negativa la casilla sale marcada. "Tarjeta de crédito" aparece en vez de "Tarjeta".
- No se puede crear ni copiar un presupuesto antes de enero 2026 ni a más de 5 meses; las flechas se bloquean en los extremos.
- La barra de totales llega al borde inferior sin franja vacía, tapa lo que hay detrás y tiene sombra violeta arriba.
- `npm run lint`, `npm run test` y `npm run build` en verde.

## Tests requeridos

- `periodRange`: días de inicio 1, 15 y 28, antes y después del día, cambio de año y febrero.
- Servicio de ajustes: valor por defecto, guardar y rechazar días fuera de 1 a 28 (también la `CHECK` de la base).
- Tarjeta de balance: título, texto del icono con el día, rango al pie, totales del período y que no cambian al filtrar la lista; la lista conserva el mes calendario por defecto.
- Resumen del día: estilo del selector y frase con 0, 1 y varios movimientos.
- Calibrar y Nueva cuenta: casilla y signo, edición de una cuenta negativa, "Tarjeta de crédito".
- Presupuestos: rechazo antes de enero 2026 y después de 5 meses (con `now` fijo), flechas y copiado.
- `StickyTotalsBar`: clases de fondo, borde y sombra.
- FAQ: la pregunta nueva sale en la lista.
