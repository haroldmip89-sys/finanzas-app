# Ocultar el saldo y detalle de movimientos

Estado: hecha (falta tu revisión con sesión)

## Objetivo

Dos mejoras pequeñas, sin migración y sin cambiar reglas financieras (parte de la spec 018, dividida en 018a, 018b y 018c):

1. **Ocultar o mostrar el saldo** de la tarjeta "Dinero disponible", como en las apps de bancos y billeteras.
2. **Ver el detalle de un movimiento** (transacción o transferencia) en un modal o panel inferior, sin página nueva, con el comentario completo.

Referencias: spec 018 original (reemplazada), 009a, 010c, 012; `docs/refactor-nextjs-neon.md`.

## Decisiones (acordadas)

1. **Preferencia solo en el dispositivo** (`localStorage`), visible por defecto; si el almacenamiento no está disponible, funciona igual sin recordarla. No se guarda nada en la base.
2. **Se enmascara toda la tarjeta de dinero disponible**: la cifra principal, "pendiente en presupuestos", "sin asignar", el monto por día, el aviso de presupuestos que superan lo disponible y el desglose de "¿Cómo se calculó?". Dejar "sin asignar" a la vista revelaría casi lo mismo que el saldo. Los demás importes de Inicio no cambian.
3. **Máscara:** `S/ ****.**`, definida como constante.
4. **Los movimientos no tienen un campo "descripción" aparte**: la descripción es la nota. El detalle muestra la nota completa solo si existe.
5. **El detalle no crea ruta nueva**: se abre al tocar el cuerpo de la fila; el menú "⋮" sigue funcionando igual.
6. **Mismas reglas de siempre**: no se edita un ajuste de saldo (se elimina y se vuelve a calibrar); eliminar sigue pidiendo confirmación; al cerrar el detalle se conservan filtros, periodo y página.

## Alcance

- Incluye:
  - Botón con icono de ojo en la tarjeta de dinero disponible: `aria-label` "Ocultar saldo" / "Mostrar saldo" (cambia con el estado, así se anuncia); el valor enmascarado se anuncia como "Saldo oculto".
  - Hook `useBalanceVisibility` (estado + `localStorage`) y constante de la máscara.
  - Componente compartido `DetailDialog` (título, filas de datos, nota opcional, acciones) en hoja inferior en móvil y diálogo desde 640 px.
  - Detalle de transacción: tipo (gasto, ingreso o ajuste), importe con signo, categoría con su icono, cuenta, fecha y nota. Acciones Editar (no en ajustes) y Eliminar.
  - Detalle de transferencia: cuenta de origen, cuenta de destino, importe, fecha y nota. Acciones Editar y Eliminar.
  - `ResourceCard` gana una prop opcional `onSelect` (la fila se vuelve seleccionable sin romper su menú).
  - Textos fijos en constantes del módulo (regla F5).
- No incluye:
  - Página de detalle por movimiento, ocultar otros importes ni persistir la preferencia en la base.
  - Cambios en filtros, paginación, consultas o reglas de movimientos.
  - La renovación visual (spec 018c).

## Archivos (previstos)

- `src/modules/available-money/` (hook `use-balance-visibility.ts`, constante de la máscara, tarjeta).
- `src/components/shared/detail-dialog.tsx` y `resource-card.tsx` (prop `onSelect`).
- `src/modules/transactions/` y `src/modules/transfers/` (diálogos de detalle, filas, estado del manager y página).
- `docs/BRIEF.md`.

## Criterios de aceptación

- AC1: el botón de ojo oculta y muestra la cifra principal y todos los importes de la tarjeta; el valor real y los cálculos no cambian.
- AC2: oculto, ningún importe de la tarjeta aparece en el texto accesible; el botón anuncia su estado con su nombre.
- AC3: la preferencia se recuerda al recargar en el mismo dispositivo; sin `localStorage` funciona sin recordar.
- AC4: tocar una fila abre el detalle con los datos del movimiento; el comentario aparece solo si existe, completo y sin cortar.
- AC5: el detalle de una transferencia muestra origen, destino, importe, fecha y nota.
- AC6: un ajuste de saldo no ofrece "Editar"; sí "Eliminar" con confirmación.
- AC7: Editar abre el formulario con los datos y Eliminar pide confirmación, igual que desde el menú; al cerrar se conservan filtros, periodo y página.
- AC8: el menú "⋮" de cada fila sigue funcionando.
- AC9: se ve bien a 360, 768 y 1280 px, en claro y oscuro, sin scroll horizontal.
- AC10: `npm run lint`, `npm run test` y `npm run build` pasan; los tests existentes no cambian de comportamiento.

## Tests requeridos

- Hook de visibilidad: valor por defecto, alternar, recordar, almacenamiento no disponible.
- Tarjeta: oculta y muestra todas las cifras (con y sin presupuestos, negativo), accesibilidad del botón y del valor enmascarado.
- Detalle de transacción: gasto, ingreso, ajuste (sin Editar), con y sin nota; acciones.
- Detalle de transferencia: datos, con y sin nota; acciones.
- Páginas: abrir el detalle desde la fila, editar y eliminar desde él, conservar filtros y página; el menú de la fila sigue operativo.
- `ResourceCard` con y sin `onSelect`.

## Orden de implementación

1. Hook, constante y ojo en la tarjeta (con sus tests).
2. `DetailDialog` y prop `onSelect` en `ResourceCard`.
3. Detalle de transacciones, luego de transferencias, con sus tests.
4. Lint, tests, build, verificación visual y commit.

## Notas de implementación

- Visibilidad del saldo con `useSyncExternalStore` (lee `localStorage`, escucha el evento `storage` y mantiene sincronizados todos los lectores; si el almacenamiento falla, usa una copia en memoria).
- La máscara cubre cifra principal, pendiente, sin asignar, por día, aviso de presupuestos y todo el desglose. El valor enmascarado se anuncia como "Saldo oculto". El botón cambia su nombre ("Ocultar saldo" / "Mostrar saldo") en vez de usar `aria-pressed`.
- `DetailDialog` compartido; `ResourceCard` ganó `onSelect` y `selectLabel` (el cuerpo es un botón, el menú sigue aparte). Se cambiaron `<p>` por `<span>` dentro de la tarjeta para que sea HTML válido.
- Detalle de transacción y de transferencia con las mismas reglas que el menú (los ajustes de saldo no se editan). Editar y Eliminar cierran el detalle y abren el formulario o la confirmación existentes; el estado de filtros y página no se toca.
- Textos fijos en `constants/` (reglas E6 y F5).
- Verificado en navegador con una página temporal (borrada) a 360 px: enmascarado de toda la tarjeta, recuerdo de la preferencia, botón en la fila del encabezado y hoja de detalle. Corregido: el botón de ojo caía a una segunda línea a 360 px.
