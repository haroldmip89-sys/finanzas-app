# Preguntas frecuentes y dos poses nuevas del cerdito

Estado: hecha (migración 0008 pendiente de aplicar a Neon con tu OK; falta tu revisión con sesión)

## Objetivo

Un **manual corto para quien usa la app**: 10 preguntas con su respuesta que ayudan a entender cómo funciona Yupi!. Las preguntas **viven en una tabla de la base de datos** (no sueltas en el código), para poder agregar, cambiar u ocultar una sin tocar la app. Cada una lleva su cerdito. Además se añaden **dos poses animadas nuevas** del cerdito: **con dinero** y **con gafas de sol y gorra**, que se usan en las preguntas frecuentes y en la pantalla de primeros pasos.

Referencias: specs 021 (guía de primeros pasos), 023 (cerdito), `docs/design/yupi-brand.md`, `docs/refactor-nextjs-neon.md`.

## Decisiones (con mi recomendación)

1. **Dónde está:** página `/faq` "Preguntas frecuentes", enlazada desde Ajustes (junto a "Primeros pasos") y desde el final de la guía. Cada pregunta es un acordeón (shadcn `accordion`, que en `base-nova` usa Base UI: sin dependencia nueva); una sola abierta a la vez.
2. **Tabla `faq_entries`** (contenido de la app, **no datos del usuario**): `id`, `position` (orden, único), `question`, `answer`, `pose` (una de las poses del cerdito, con CHECK), `published` (verdadero por defecto), `created_at`. **No lleva `user_id`**: es el mismo manual para todas las personas (excepción razonada a B4; el servicio igual exige sesión con `requireUserId()` antes de leer). Las 10 preguntas iniciales entran **por la propia migración** (`INSERT`); para agregar otra basta un `INSERT` en Neon o una migración nueva. **No hay pantalla para editarlas** (queda fuera).
3. **Migración aditiva `0008`**, revisada antes de aplicarla; **se aplica a Neon solo con tu OK explícito**.
4. **Poses nuevas** en `Mascot` (pasa de 5 a 7), dibujadas con las mismas partes `data-part`:
   - `rich` (con dinero): sostiene un billete y una moneda; **animación:** monedas pequeñas que suben y se desvanecen.
   - `cool` (con gafas de sol y gorra): gafas oscuras y gorra con visera; **animación:** las gafas bajan hasta la nariz al aparecer y la cabeza hace un movimiento corto de "ritmo".
   - Mismas reglas que el resto: decorativas, se animan desde 40 px (o con `animated`) y se apagan con `prefers-reduced-motion`.
5. **"Pantalla onboarding" = la guía de primeros pasos (`/guide`) y su tarjeta en Inicio.** Cerdito **con dinero** en la cabecera de la guía (reemplaza al "celebrando" de 72 px) y cerdito **con gafas y gorra** cuando los pasos esenciales ya están listos ("Con esto ya está lista"). *Si por onboarding quisiste decir otra pantalla (por ejemplo la de bienvenida tras registrarse), dímelo al aprobar.*
6. **Cada pregunta con su cerdito:** el campo `pose` decide cuál sale (junto a la pregunta, 32 px). Las dos nuevas se usan en las respuestas sobre dinero y sobre "ya está lista".

## Las 10 preguntas (propuesta; puedes cambiar el texto al aprobar)

| # | Pregunta | Idea de la respuesta | Cerdito |
|---|---|---|---|
| 1 | ¿Por dónde empiezo? | Crea tus cuentas con su saldo, agrega las categorías que quieras, asigna el presupuesto del mes y ya puedes anotar a diario. Está en Primeros pasos. | cool |
| 2 | ¿Qué es el "dinero disponible"? | Tu dinero líquido menos la deuda de tarjetas y lo reservado; es lo que de verdad puedes gastar. | rich |
| 3 | ¿Cuál es la diferencia entre una cuenta y una categoría? | La cuenta es dónde está el dinero (efectivo, banco, tarjeta); la categoría es en qué se gasta o de dónde viene. | happy |
| 4 | ¿Para qué sirve el presupuesto del mes? | Fija cuánto piensas gastar por categoría y te dice cuánto te queda sin pasarte. | thinking |
| 5 | ¿Qué es "Calibrar saldo"? | Escribes el saldo real de una cuenta y la app registra un solo ajuste por la diferencia; no cuenta como ingreso ni gasto. | thinking |
| 6 | ¿Qué es una compra evitada y una pospuesta? | Evitada es lo que decidiste no comprar; pospuesta es la que pensarás: te la recuerda y solo suma cuando la confirmas. | celebrating |
| 7 | ¿Qué es la compra consciente? | Una pausa opcional antes de una compra grande, con el límite que tú fijas en Ajustes. | worried |
| 8 | ¿Cómo registro un pago de tarjeta de crédito? | Con una transferencia "Pagar tarjeta" desde la cuenta con la que pagas; así baja la deuda sin contarse como gasto otra vez. | rich |
| 9 | ¿Puedo ocultar mi saldo? | Sí, con el ojo de la tarjeta de dinero disponible; se guarda solo en este dispositivo. | cool |
| 10 | ¿Mis datos están seguros? ¿Puedo instalar la app? | Cada dato es solo tuyo, y puedes instalar Yupi! en el teléfono desde el menú del navegador. | happy |

## Alcance

- Incluye: tabla `faq_entries` + migración `0008` con las 10 filas; servicio `listFaq()` (fábrica `createFaqService(db)`), acción fina, hook, página `/faq` con acordeón, estados de carga y error, enlace en Ajustes y en la guía; poses `rich` y `cool` con sus animaciones; uso en la guía y en las preguntas; docs (`yupi-brand.md`, BRIEF §4); tests.
- No incluye: pantalla para editar preguntas, búsqueda, preguntas por usuario, ni traducciones.

## Reglas

- Textos fijos de interfaz (título, "Preguntas frecuentes", mensajes) en `constants/`; el contenido de las preguntas, en la base.
- Componente solo dibuja; lógica en el hook; la acción valida y llama primero a `requireUserId()`; el servicio es el único que toca la base (A1, A2, D1, D2). Ruta nueva con `metadata`, `loading.tsx`, `error.tsx`, entrada en `robots` y enlace (F6). Solo tokens (F1); respeta `prefers-reduced-motion` (F4).
- Los CHECK de la tabla (`pose` válida, `position` única) también viven en la base (B2).

## Archivos (previstos)

- `src/db/schema/faq-entries.table.ts`, `index.ts`, migración `drizzle/0008_*.sql`.
- `src/modules/faq/` (`constants`, `types`, `services`, `actions`, `hooks`, `components`), `src/app/(app)/faq/` (`page`, `loading`, `error`), `src/components/ui/accordion.tsx`.
- `src/components/shared/mascot.tsx`, `src/app/globals.css`, `src/modules/getting-started/` (cabecera y mensaje final), `settings-items.ts`, `robots.ts`.

## Criterios de aceptación

- `/faq` lista las 10 preguntas en orden, cada una con su cerdito; solo se ven las publicadas; se abre una a la vez.
- Agregar una fila a `faq_entries` la muestra sin cambiar código.
- `rich` y `cool` se ven y se animan (desde 40 px) y quedan quietas con `prefers-reduced-motion`.
- La guía muestra al cerdito con dinero arriba y al de gafas y gorra cuando lo esencial está listo.
- Nadie sin sesión lee las preguntas; la base rechaza una `pose` inválida.
- `npm run lint`, `npm run test` y `npm run build` en verde.

## Tests requeridos

- Servicio con PGlite y la migración real: devuelve las 10 en orden, oculta las no publicadas, rechaza `pose` inválida y `position` repetida.
- Acción: exige sesión (entra en `actions-auth.test.ts`).
- Página: lista, acordeón de una abierta a la vez, estados de carga y error.
- `Mascot`: las dos poses nuevas existen con sus partes; `MASCOT_POSES` pasa a siete.
- Guía: cerdito con dinero arriba y de gafas y gorra al terminar lo esencial.

## Decisiones aprobadas

- Aprobada con un añadido: el cerdito a la derecha de la tarjeta "Evolución del gasto" de Inicio (celebrando, preocupado, feliz o durmiendo según el gasto frente al mes anterior).
