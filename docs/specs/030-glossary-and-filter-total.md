# Glosario en Ajustes, total al filtrar movimientos y campana visible

Estado: hecha (migración 0014 sin aplicar a Neon; falta tu revisión con sesión)

Referencias: specs 024 (preguntas frecuentes), 027 (período), 028a (Alcancía y campana), `docs/GLOSSARY.md`, `docs/refactor-nextjs-neon.md`.

## Objetivo

1. Un **Glosario** en Ajustes, debajo de Preguntas frecuentes, con los términos de la app explicados en pocas líneas, guardado en la **base de datos** (como las preguntas) y con un **cerdito animado** en cada término.
2. Al **filtrar los movimientos**, mostrar el **total** de lo filtrado **al lado del título "Filtros"**, sin empujar las tarjetas hacia abajo.
3. La **campana** de avisos no se ve si el historial de cierres está apagado; se propone dejarla siempre visible.

## 1. Glosario

### Decisiones (con mi recomendación)

1. **Tabla `glossary_terms`** (contenido de la app, igual para todos, sin `user_id`, como `faq_entries`): `id`, `position` (única), `term`, `definition`, `pose` (una de las poses del cerdito, con `CHECK`), `published`, `created_at`. Los términos iniciales entran con la **migración** (la siguiente en orden, aditiva); agregar uno después es un `INSERT` en Neon. **Se aplica a Neon solo con tu OK explícito.**
2. **Página `/glossary`** ("Glosario"), con `metadata`, `loading.tsx`, `error.tsx`, entrada en `robots` y enlace en Ajustes **debajo de Preguntas frecuentes** (el glosario pasa a ser el último; la regla de que Preguntas frecuentes va al final se ajusta).
3. **Mismo diseño que las preguntas frecuentes:** acordeón de uno abierto a la vez, cerdito de 32 px **animado** a la izquierda de cada término, cabecera de página con cerdito, estado vacío con el cerdito durmiendo.
4. **Servicio `listGlossary` con acción fina** (`requireUserId()` primero, solo los publicados en su orden), hook y componentes, igual que preguntas frecuentes. Entra en el test de protección de acciones.
5. **Contenido de `docs/GLOSSARY.md`** como base, pero reescrito para quien usa la app (más corto, sin jerga de desarrollo). `docs/GLOSSARY.md` sigue siendo la referencia interna.

### Términos propuestos (puedes cambiarlos al aprobar)

| # | Término | Explicación corta | Cerdito |
|---|---|---|---|
| 1 | Saldo de una cuenta | Lo que tiene (o debe) esa cuenta hoy: su saldo inicial más ingresos, menos gastos, más o menos transferencias y ajustes. Una tarjeta de crédito es deuda, no dinero. | happy |
| 2 | Saldo inicial | Con lo que empieza una cuenta en Yupi!. Es el punto de partida, no un ingreso del período. | happy |
| 3 | Dinero disponible | Una estimación de lo que puedes gastar: tu dinero líquido menos la deuda de tus tarjetas. Las cuentas con "Incluir en dinero disponible" apagado, como la Alcancía, quedan fuera. | rich |
| 4 | Período | El rango de fechas del balance. Empieza el día que eliges en Ajustes → Período del balance (del 1 al 28) y termina el día anterior del mes siguiente. | thinking |
| 5 | Balance del período | Ingresos menos gastos del período. Si es positivo, ingresaste más de lo que gastaste. No significa que tengas ese dinero libre: depende de tus saldos. | thinking |
| 6 | Ingresos y gastos | Lo que entra y lo que sale. Las transferencias entre tus cuentas y los ajustes de saldo no cuentan como ingreso ni como gasto. | cool |
| 7 | Presupuesto | El límite que te pones para gastar en una categoría durante un mes. Es una guía, no dinero guardado. | thinking |
| 8 | Presupuesto restante | Lo que te queda del límite de una categoría: el límite menos lo que ya gastaste en ella. | thinking |
| 9 | Transferencia | Mover dinero entre tus propias cuentas. Baja una y sube la otra; no es gasto ni ingreso. | happy |
| 10 | Pagar tarjeta | Una transferencia desde una cuenta tuya hacia la tarjeta: baja la deuda sin contarse como un gasto otra vez. | rich |
| 11 | Calibrar saldo | Corregir el saldo de una cuenta para que coincida con el real. Yupi! guarda un solo ajuste por la diferencia, que no es ingreso ni gasto. | worried |
| 12 | Alcancía | Una de tus cuentas que apartas para ahorrar. Su saldo es el saldo real de esa cuenta; reservar es una transferencia a ella. Queda fuera del dinero disponible. | rich |
| 13 | Reservar | Mover dinero de una cuenta a tu Alcancía con una transferencia real, sin pasar de lo que tiene la cuenta. | rich |
| 14 | Cierre del período | Revisar el balance de un período terminado y decidir cuánto reservar. Queda guardado en el historial y puedes verlo desde la campana. | celebrating |
| 15 | Disponible sin reservar | La parte positiva del balance de un cierre que no reservaste. Solo explica tu decisión: no es una cuenta ni suma saldo. | thinking |
| 16 | Meta de ahorro | Un objetivo con aportes y una barra de avance. Los aportes no mueven tu dinero ni cambian tus saldos. | celebrating |
| 17 | Compra evitada y pospuesta | Evitada: decidiste no comprar y suma a lo que llevas sin gastar. Pospuesta: la vas a pensar; solo pasa a evitada cuando tú lo confirmas. | celebrating |
| 18 | Compra consciente | Una pausa opcional antes de una compra grande, con el límite que tú fijas. Nunca te bloquea. | worried |

## 2. Total al filtrar los movimientos

1. **Cuándo:** solo cuando hay filtros activos (cuando cambias algo del período por defecto o eliges tipo, cuenta o categoría). Sin filtros no se muestra nada nuevo.
2. **Dónde:** en la fila del título del contenedor **Filtros**, a la derecha, junto a "Activos". Es una línea corta que no cambia la altura del contenedor ni empuja las tarjetas de abajo. Visible aunque el contenedor esté cerrado.
3. **Qué muestra** (un solo total, con su etiqueta en texto):
   - Si filtras por **Gastos**: "Gastos S/ X".
   - Si filtras por **Ingresos**: "Ingresos S/ X".
   - Si no hay tipo: "Balance ±S/ X" (ingresos menos gastos de lo filtrado), con signo menos si es negativo.
4. **De dónde sale:** de los totales que ya devuelve la lista para esos filtros (no cuenta los ajustes de saldo, igual que la tarjeta del balance). Sin consulta nueva. Se oculta con el ojo de ocultar saldo, como las demás cifras.
5. **Móvil:** si no cabe en una línea con "Activos", se acorta ("Activos · Gastos S/ 120.00") y usa `min-w-0` con `truncate`.

## 3. Campana siempre visible

Hoy la campana solo aparece con "Guardar el historial de cierres" activo, por eso no se ve si no lo activaste. **Recomiendo dejarla siempre visible:** con el historial apagado, la campana abre un panel con el cerdito durmiendo y una invitación "Activa el historial de cierres para recibir el balance de cada período", con un enlace a Ajustes → Alcancía. Con el historial activo se comporta como hoy (avisos, quitar, historial). Esto cambia lo decidido en la 028a ("sin él, el lugar queda libre") porque la idea era que no estorbara, pero así no se descubre la función.

## Alcance

- Incluye: migración (tabla y términos), servicio, acción, hook y página del glosario, entrada en Ajustes, componente de lista compartido con las preguntas frecuentes, total en el contenedor de filtros, campana siempre visible, tests y docs (`BRIEF`, `yupi-brand`, `DEPLOY`).
- No incluye: buscador del glosario, términos por usuario, edición de términos desde la app ni total en Transferencias.

## Reglas

- Textos fijos en constantes, contenido en la base; solo tokens de color; objetivos de 44 px y foco visible; `min-w-0` con `truncate`.
- Acción fina con `requireUserId()` primero; el servicio es el único que toca la base. Los `CHECK` de `pose` y `position` única también viven en la base.
- Cerditos animados desde 40 px o con `animated` (los de 32 px del acordeón ya lo llevan).

## Preguntas antes de aprobar

1. **Refactor de código existente** (regla del proyecto). La lista de preguntas frecuentes (acordeón con cerdito) se repetiría para el glosario. **Recomiendo extraer un componente compartido** (`PigAccordion`) y usarlo en las dos páginas, sin cambiar el comportamiento de las preguntas. ¿Se extrae ahora o se duplica?
2. **Total al filtrar:** ¿te parece bien que muestre un solo total según el tipo (gastos, ingresos o balance)? ¿O prefieres ver ingresos y gastos a la vez?
3. **Campana:** ¿siempre visible (recomendado) o solo con el historial activo, como hoy?
4. **Términos del glosario:** ¿la lista y las explicaciones de arriba están bien, o cambias, quitas o agregas alguno?

## Criterios de aceptación

- AC1: Ajustes muestra "Glosario" debajo de "Preguntas frecuentes", y `/glossary` abre sin errores con los términos en su orden.
- AC2: cada término lleva su cerdito animado, se abre uno a la vez y los no publicados no se ven.
- AC3: agregar un término a la tabla lo muestra sin cambiar código; la base rechaza una pose inválida o una posición repetida.
- AC4: sin filtros activos no aparece el total; con filtros aparece junto al título del contenedor, con su etiqueta, y las tarjetas de abajo no se mueven.
- AC5: el total coincide con los totales de la lista (gastos, ingresos o balance, sin ajustes de saldo) y se oculta al ocultar el saldo.
- AC6: la campana se ve siempre; con el historial apagado explica cómo activarlo y enlaza a su configuración.
- AC7: lint, tests y build en verde, y la experiencia comprobada en móvil y escritorio.

## Tests requeridos

- Servicio con PGlite y migraciones reales: lista los publicados en orden, oculta los no publicados, rechaza pose inválida y posición repetida; la acción exige sesión.
- Página del glosario: lista, acordeón de uno abierto, cerditos animados, estados de carga, vacío y error.
- Filtros: sin filtros no hay total; con tipo gastos, ingresos y sin tipo muestra la etiqueta y el importe correctos; se oculta con el saldo oculto; no cambia el alto del contenedor.
- Campana: visible con el historial apagado con la invitación y el enlace; con el historial activo, igual que antes.
- Ajustes: orden de las entradas con el glosario al final.

## Orden de implementación

1. Migración, servicio, acción y hook del glosario; extraer el componente compartido (si se aprueba).
2. Página, ruta y entrada en Ajustes.
3. Total en el contenedor de filtros.
4. Campana siempre visible.
5. Tests, lint, build, revisión en móvil y escritorio, y docs.

## Decisiones aprobadas

- Aprobada por el usuario **con todas las recomendaciones**: se extrae ahora un componente compartido (`PigAccordion`) para preguntas frecuentes y glosario; el total al filtrar es uno solo según el tipo (gastos, ingresos o balance); la campana se ve siempre; y la lista de 18 términos queda como está escrita.

## Notas de la implementación

- Migración `0014_glossary_terms`: crea la tabla (con `CHECK` de la pose, posición única y textos no vacíos) e inserta los 18 términos. Es aditiva.
- Componente compartido `PigAccordion` (`components/shared`), usado por preguntas frecuentes y por el glosario. El comportamiento de las preguntas no cambió.
- El total del contenedor de filtros sale de `describeFilterTotal`, a partir de los totales que ya devuelve la lista; se comprobó en 360 px que cabe en la misma línea.
- La campana ahora se ve siempre; con el historial apagado abre un panel con el cerdito durmiendo y un enlace a `/piggy`. Esto reemplaza lo decidido en la 028a ("sin historial, el lugar queda libre").
