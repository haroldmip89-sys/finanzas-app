# Identidad visual de Yupi: mascota, inicio, efectos y renovación de Movimientos

Estado: hecha (018c-1 a 018c-4; falta tu revisión con sesión de Movimientos y los formularios)

## Objetivo

Dar a Yupi una identidad reconocible y una primera impresión cuidada, sin cambiar funciones ni lógica financiera:

1. Identidad de marca (paleta, voz, estilo de la mascota) con las skills `ui-ux-pro-max:brand` y `ui-ux-pro-max:design`.
2. Mascota Yupi (cerdito rosa) en 5 poses SVG, integrada en algunas vistas.
3. Página de inicio pública (hoy solo título, frase y dos botones) pensada como primera impresión.
4. Efectos visuales sutiles en el botón "+", tarjetas de saldo y balance, filtros y los 4 destinos del menú.
5. Celebraciones puntuales (confetti) y transición lateral al cambiar de destino del menú.
6. Renovación pequeña de Movimientos y formularios, tomando como referencia la captura local de Zieflow (solo inspiración, no se copia; la captura está en `docs/design/`, ignorada por git, y nunca se sube).

Se hace **al final** del roadmap actual. Si el alcance crece, se divide en 018c-1 (identidad y mascota), 018c-2 (inicio), 018c-3 (efectos y transiciones) y 018c-4 (Movimientos y formularios), cada una con su aprobación.

## Principios (acordados)

1. Se conserva todo el contenido del producto y la lógica financiera.
2. Tema oscuro por defecto, con tema claro intacto; solo tokens semánticos (regla F1), sin colores fijos.
3. Mobile-first a 360, 768 y 1280 px, sin scroll horizontal.
4. Toda animación se apaga con `prefers-reduced-motion` (regla F4) y nunca bloquea la interacción.
5. Poca animación y con sentido: celebrar logros, no decorar errores ni deuda.
6. Dependencias nuevas solo si se justifican, en un commit aparte (regla G4). Prioridad: CSS puro, luego patrones copiados (sin dependencia), luego librería.

## Alcance

### A. Identidad de marca

- Revisión del logo actual (`public/yupi-logo.png`) y definición de paleta de marca sobre los tokens existentes, tono de voz (calmado, sin culpa, cercano) y reglas de uso de la mascota.
- Resultado: un documento corto `docs/design/yupi-brand.md` (sí se sube; contiene decisiones, no capturas).

### B. Mascota

- 5 poses en SVG con partes separadas (cuerpo, orejas, ojos, boca) para animar con CSS: feliz, pensando, celebrando, preocupada y durmiendo.
- Se dibujan a mano a partir del logo (no hay una skill que vectorice automáticamente). Si el usuario descarga imágenes generadas con `ui-ux-pro-max:design`, se usan como referencia.
- Se prueban en un Artifact y se aprueban antes de tocar la app.
- Componente `Mascot` (prop `pose`, tamaño, `aria-label` o decorativa) en `src/components/shared`.
- Dónde aparece: hero de inicio (feliz), estados vacíos (durmiendo o pensando), compra consciente (pensando), compra evitada o presupuesto cumplido (celebrando), mensajes de error (preocupada, tono calmado).

### C. Página de inicio

- Hero con mascota, titular "Yupi!", frase corta y los dos botones actuales (iniciar sesión y crear cuenta).
- Fondo con degradado y luces suaves en ambos temas.
- Maqueta estática de la tarjeta "Dinero disponible" con cifras de ejemplo (marcadas como ejemplo).
- Tres bloques breves: saber cuánto puedes gastar, evitar compras impulsivas, controlar presupuestos.
- Pie con enlaces a privacidad y términos si ya existen.
- `metadata` con título y descripción (regla F6); sin datos reales del usuario.

### D. Efectos

- Botón "+": borde de luz giratorio (`conic-gradient` con `@property`) y brillo que barre cada pocos segundos.
- Tarjetas de dinero disponible y de balance: borde degradado sutil y número que cuenta solo en la primera carga (no en cada render).
- Filtros y los 4 botones de navegación: indicador activo que se desliza, rebote corto del icono y brillo en el estado activo.
- Entrada escalonada de tarjetas (unos 50 ms entre cada una).
- Implementación en CSS puro con patrones tipo Magic UI copiados al repositorio; sin dependencia nueva para esto.

### E. Celebraciones y transiciones

- Confetti corto (1 a 2 s) al crear un presupuesto y al cumplirlo al cierre del mes, con `canvas-confetti` (~3 KB, carga diferida, colores tomados de los tokens). Es la única dependencia nueva prevista.
- Check animado discreto al guardar un movimiento (sin confetti).
- Transición lateral al cambiar de destino del menú: la dirección sale del orden del menú. Primera opción: View Transitions API (nativa). Segunda, si interfiere con las sheets: `motion` con `AnimatePresence`. Se decide al probar en móvil.

### F. Movimientos y formularios

- Lista más compacta y legible (descripción, categoría, cuenta, fecha, importe con signo).
- Cabecera con el resumen del periodo (ya hecha en 018a, solo ajustes finos).
- Formularios de transacción y transferencia: espaciado, jerarquía, foco y teclado numérico; mismos campos y flujo.
- Antes de esta parte se revisa la captura de Zieflow y se listan los detalles concretos que se toman.

## No incluye

- Cambios de lógica, datos, migraciones ni nuevas pantallas funcionales.
- Animaciones en cifras de saldo en cada actualización, ni efectos festivos en errores o deuda.
- Mascota con voz, chat o inteligencia artificial.
- Copiar el diseño de Zieflow.

## Reglas

- Ningún efecto depende solo del color ni del movimiento para transmitir información; el estado también va en texto.
- Sin `style={{}}` salvo valores dinámicos; efectos con clases y CSS en `globals.css`.
- Constantes de duración y retardo en `constants/` (regla E6).
- Componentes solo renderizan; la lógica de disparo (por ejemplo, cuándo lanzar el confetti) va en un hook.

## Archivos (previstos)

- `docs/design/yupi-brand.md` (decisiones de marca).
- `src/components/shared/mascot.tsx` y SVG de las 5 poses.
- `src/app/page.tsx` y componentes de inicio en `src/modules/landing/`.
- `src/app/globals.css` (efectos y `@property`).
- Botón "+", tarjetas de saldo y balance, filtros y navegación (ajustes de clases).
- `src/modules/budgets/hooks/` (disparo del confetti).
- `package.json` y `package-lock.json` (solo `canvas-confetti`, commit aparte).

## Criterios de aceptación

- AC1: las 5 poses existen, se ven bien en claro y oscuro y se aprobaron en el Artifact antes de integrarlas.
- AC2: el inicio muestra mascota, titular, frase, los dos botones, maqueta de ejemplo y tres bloques, sin scroll horizontal a 360 px.
- AC3: botón "+", tarjetas, filtros y menú tienen sus efectos; con `prefers-reduced-motion` no hay movimiento.
- AC4: crear un presupuesto lanza confetti una sola vez; no se lanza al recargar ni al editar.
- AC5: la transición lateral sigue el orden del menú y no rompe las sheets ni el botón atrás.
- AC6: la lista de Movimientos y los formularios mejoran sin cambiar campos ni flujo.
- AC7: contraste y objetivos táctiles de 44 px se mantienen; `aria-label` en la mascota cuando comunica algo.
- AC8: `npm run lint`, `npm run test` y `npm run build` pasan; no se sube ninguna captura.

## Tests requeridos

- `Mascot`: cada pose renderiza, decorativa por defecto, con etiqueta cuando se indica.
- Hook del confetti: se dispara una vez por presupuesto creado y no con `prefers-reduced-motion`.
- Componentes con efectos: siguen exponiendo los mismos roles y nombres accesibles.
- Verificación visual en 360, 768 y 1280 px, claro y oscuro (navegador).

## Decisiones por resolver al empezar

1. Estilo exacto de la mascota (plano, con contorno, con degradado suave).
2. Si la transición lateral usa View Transitions o `motion`.
3. Si se divide en 018c-1 a 018c-4.

Esta spec no se implementa hasta que se apruebe.

## Nota (spec 018d)

La cabecera móvil con saludo "Hola, <nombre>" se hace en la spec 018d. Aquí solo se añade la imagen de Yupi en esa cabecera cuando la mascota esté aprobada.

## División y orden (actualizado)

Tras revisar el icono actual (cerdito rosa con brillo suave, mejillas sonrosadas, puño en alto, monedas y flecha verde sobre fondo morado) y las letras "Yupi!" (blancas, contorno morado oscuro, "!" y subrayado naranjas, sombra lila), se divide en cuatro partes, cada una con su aprobación:

1. **018c-1 — Identidad y mascota:** documento de marca, letras en SVG y las 5 poses del cerdito. Se aprueban en un Artifact antes de tocar la app.
2. **018c-2 — Página de inicio** con la mascota y las letras.
3. **018c-3 — Efectos, confetti y transición del menú.**
4. **018c-4 — Movimientos y formularios** (con la captura local de Zieflow como referencia).

### Cómo se hace 018c-1

- **Letras "Yupi!":** se vectorizan por colores a partir de `docs/design/Yupi! - Letras.png` (blanco, morado y naranja → SVG limpio, sin fondo). Se usa una herramienta de trazado (por ejemplo `vtracer`), que se descarga **solo con permiso explícito**. La sombra violeta se añade con CSS (`drop-shadow` con tokens), no en la imagen.
- **Mascota:** se dibuja a mano en SVG con partes separadas (cuerpo, orejas, ojos, boca, brazo) para animarla con CSS. Estilo propuesto: plano con degradados suaves y mejillas sonrosadas, fiel a los colores del icono; **no** copia el acabado brillante 3D, que no se puede reproducir bien en SVG a mano. Poses: feliz, pensando, celebrando, preocupada y durmiendo.
- **Marca:** `docs/design/yupi-brand.md` con paleta, voz y reglas de uso, apoyado en las skills `ui-ux-pro-max:brand` y `ui-ux-pro-max:design`.

### Decisiones por aprobar para empezar 018c-1

1. Estilo de la mascota: plano con degradados suaves (recomendado) frente a intentar acercarse al acabado 3D del icono.
2. Permiso para descargar `vtracer` y vectorizar las letras.
3. Si el icono actual del cerdito se conserva tal cual para el favicon y la PWA (recomendado) o se reemplaza por la nueva mascota.

### Notas de implementación de 018c-1

- Letras vectorizadas: `public/brand/yupi-letras.svg` (tres tintas, sin fondo; la sombra violeta se añade con CSS).
- Mascota: `src/components/shared/mascot.tsx` con 5 poses; la lengua de las poses feliz y celebrando se recorta a la boca para que no sobresalga.
- Marca: `docs/design/yupi-brand.md`. Artifact de aprobación: "Marca Yupi".
- Falta para cerrar 018c-1: nada. Las letras y la mascota se usan en la app en 018c-2.

### Notas de implementación de 018c-2

- Página de inicio en `src/modules/landing/` (hero, maqueta de dinero disponible con cifras de ejemplo marcadas "Ejemplo", cuatro bloques y pie). `src/app/page.tsx` solo redirige a Inicio si hay sesión.
- El hero usa el cerdito 3D del icono (`public/brand/yupi-hero.png`, copia de `docs/design/63692.png`) servido con `next/image`, en lugar de la mascota SVG, por decisión del usuario. En móvil el cerdito va arriba, a 220 px.
- Sin enlaces a privacidad y términos: esas páginas no existen todavía.
- Verificada a 360 px (sin scroll horizontal) y a 1280 px, en oscuro y claro.

### Notas de implementación de 018c-3

- Efectos en CSS puro (`src/app/globals.css`): `fx-ring` (anillo de luz giratorio) y `fx-shine` (brillo) en el botón "+"; `fx-card` (borde degradado que gira despacio) en la tarjeta de dinero disponible y el balance de Movimientos; `fx-stagger` (entrada escalonada) en Inicio; icono del menú con rebote y resplandor al activarse. La regla global de `prefers-reduced-motion` los apaga.
- Confetti: `canvas-confetti` (dependencia en commit aparte), cargado solo al usarlo, con los colores de la marca, sin movimiento si se pide menos y sin afectar a la acción. Se lanza solo al **crear** un presupuesto, no al editarlo.
- Transición lateral: `PageTransition` desliza la página entrante hacia el lado del destino del menú (derecha al ir hacia Ajustes, izquierda al volver) y solo hace fundido dentro de un mismo destino. Sin View Transitions API: no necesita configuración y no interfiere con las hojas.
- Decididos fuera de esta parte: contador animado de cifras (un saldo no debe mostrar números intermedios falsos), confetti al cumplir un presupuesto al cierre del mes (necesita lógica de cierre propia), check animado al guardar un movimiento y animar los filtros.

## Detalle de 018c-4 — Movimientos y formularios (borrador, por aprobar)

La captura local de Zieflow (no se sube al repositorio) muestra tres pantallas: **inicio** con saludo, tarjeta de balance con ingresos y gastos, aviso de resumen y lista de movimientos recientes con un icono en recuadro de color; **nuevo gasto** con una cuadrícula de categorías con icono (la elegida resaltada), el monto grande sobre una barra oscura con teclado numérico propio y "Guardar" arriba; y **detalle** con los movimientos agrupados por día bajo una cabecera de fecha. Se toma solo la composición, no el diseño.

### Qué se toma y qué no

| De la captura | Qué se hace en Yupi |
|---|---|
| Movimientos agrupados por día con cabecera de fecha | **Sí.** La lista se agrupa por día ("Hoy", "Ayer", "5 dic") con el total del día en la cabecera |
| Icono de categoría en recuadro de color | **Sí.** Recuadro teñido con tokens: ingresos con `income`, gastos con `primary`; los ajustes de saldo, neutro |
| Cuadrícula de categorías con icono arriba y nombre abajo, la elegida resaltada | **Sí.** `CategoryChips` pasa de botones en 2 columnas a recuadros en 3 columnas (icono sobre nombre), más el recuadro "Más…" |
| Monto grande y centrado | **Sí.** El campo de monto del formulario de transacción sube a tamaño grande con el prefijo "S/", sin cambiar su lógica |
| Teclado numérico propio | **No** (recomendado): el teclado numérico nativo del teléfono ya cubre el caso (`inputMode="decimal"`), y uno propio añade lógica y problemas de accesibilidad |
| Aviso "revisa tu resumen" en el inicio | **No:** ya existe la tarjeta "Resumen de la semana" |
| Saludo con avatar | **Ya hecho** (spec 018d, cabecera móvil) |

### Alcance

- `TransactionsPage`: lista agrupada por día con cabecera (fecha en texto y total neto del día); la paginación y los filtros actuales se mantienen, y el agrupado se hace dentro de la página mostrada.
- `TransactionRow`: recuadro de color en el icono; el subtítulo deja de repetir la fecha (la da la cabecera) y muestra la cuenta.
- `CategoryChips` en cuadrícula de 3 columnas con icono sobre nombre.
- Formulario de nueva transacción: monto grande centrado; mismos campos, mismo flujo y mismas validaciones. El formulario de transferencia recibe el mismo monto grande.
- Función pura de agrupado por día (`groupByDay`) con su test, hooks para la lógica y constantes para los textos ("Hoy", "Ayer").

### Fuera de alcance

Teclado numérico propio, cambios de datos, de filtros o de la hoja de detalle, y cualquier lógica financiera.

### Criterios de aceptación

- AC1: Movimientos se agrupa por día, con "Hoy" y "Ayer" en texto, y el total neto del día en la cabecera; los ajustes de saldo y las transferencias no entran en ese total.
- AC2: cada fila muestra su icono en recuadro con el color del tipo, y el importe sigue yendo con signo y no solo con color.
- AC3: las categorías del formulario se ven en 3 columnas con la elegida resaltada, accesibles como grupo de opciones con teclado.
- AC4: el monto del formulario es grande, centrado y sigue aceptando solo dígitos y hasta 2 decimales.
- AC5: se ve bien a 360, 768 y 1280 px, en claro y oscuro, sin scroll horizontal y con objetivos táctiles de 44 px.
- AC6: `npm run lint`, `npm run test` y `npm run build` pasan; los tests existentes cambian solo donde cambia el texto o la estructura visible.

### Tests requeridos

- `groupByDay`: agrupa por fecha, orden descendente, "Hoy" y "Ayer" con la fecha de Lima, total neto por día, excluye ajustes y transferencias del total.
- Lista: cabeceras por día, filas dentro de su grupo, estado vacío y paginación intactos.
- `CategoryChips`: selección, grupo de opciones, "Más…".
- Formulario: el monto grande sigue filtrando caracteres; el flujo de guardado no cambia.

### Decisiones por aprobar

1. Agrupar por día con total (recomendado).
2. Sin teclado numérico propio (recomendado).
3. Cuadrícula de categorías en 3 columnas (recomendado).

### Notas de implementación de 018c-4

- Movimientos agrupados por día (`groupByDay` en `transactions-grouping.ts`): cabecera con "Hoy", "Ayer" o la fecha y el neto del día (ingresos menos gastos; los ajustes de saldo se muestran pero no suman). Las filas ya no repiten la fecha.
- Icono en recuadro teñido: ingresos con `income`, ajustes neutros y gastos con el color de marca (`ResourceCard` ganó la prop `iconClassName`).
- `CategoryChips` en cuadrícula de 3 columnas con icono sobre nombre.
- Monto grande y centrado en el formulario de transacción y en el de transferencia (`LARGE_AMOUNT_INPUT_CLASS`); sin teclado propio, como se decidió.
- Verificado en una página temporal (borrada) a 400 px en oscuro; la lista real necesita tu sesión.

### Ajuste posterior de 018c-2 (diciembre 2026)

- El botón "Crear cuenta" del hero lleva el brillo diagonal (`fx-shine`).
- La maqueta de ejemplo ya muestra un presupuesto ("Pendiente en presupuestos S/ 720.00"), como la tarjeta real, en vez de "Sin asignar".
- Pie: icono de copyright y "Yupi - Todos los derechos reservados".

### Ajuste posterior 2 de 018c-2 (diciembre 2026)

- **Las tarjetas de ejemplo son las reales:** se separó la vista de la tarjeta de dinero disponible (`AvailableMoneyPanel`, recibe las cifras ya calculadas) de su contenedor con datos (`AvailableMoneyCard`), y la lista de movimientos por día (`TransactionDayList`, con filas de solo lectura si no hay acciones). La página de inicio usa esas mismas piezas y `TransactionsSummary`, con cifras de ejemplo que pasan por las mismas funciones (`computeAvailableMoney`, `computeBudgetAllocation`, `groupByDay`). Por eso la tarjeta tiene el globo de "Estimado", el ojo, "¿Cómo se calculó?" y el borde que gira.
- **Excepción a D8:** la página de inicio importa esos componentes de sus módulos a propósito, para mostrar la app real. Se acepta mientras sean la fuente única.
- Nueva sección con el balance y sus movimientos de ejemplo (hoy y ayer).
- Animación al bajar: `fx-scroll-reveal` (animaciones por scroll del navegador; donde no existen, todo se ve desde el inicio; se apaga con movimiento reducido).
- Pulso lento en la imagen del hero (`fx-pulse`) y "Sabe cuánto" en verde (`text-success`).

- La sombra del hero (`fx-glow`) pasa despacio por los colores de la marca (violeta, rosa, amarillo, verde y azul, con tokens) mientras la imagen late; en reposo o con movimiento reducido queda violeta.
