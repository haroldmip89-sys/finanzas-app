# Finanzas App — Product Brief

**Estado:** Vigente  
**Versión:** 0.3 (2026-12-06; parte de la propuesta `docs/BRIEF-v0.2.md` y refleja lo construido)  
**Producto:** Yupi! (repositorio `finanzas-app`)  
**Tipo:** Aplicación web responsive de finanzas personales  
**Moneda:** Sol peruano (PEN)  
**Enfoque:** control de gastos, prevención de compras impulsivas y disponibilidad real de dinero.

---

## 1. Visión

Aplicación de finanzas personales para registrar y controlar ingresos, gastos, cuentas y tarjetas de crédito, que ayude a tomar mejores decisiones de consumo. Uso inicial personal; diseñada desde el día uno como multiusuario (cada usuario solo ve sus datos).

No debe limitarse a mostrar cuánto se gastó. Debe ayudar a responder tres preguntas:

1. ¿Cuánto dinero puedo gastar realmente?
2. ¿Estoy gastando más de lo que debería?
3. ¿Qué compras impulsivas puedo evitar para mejorar mi situación financiera?

**Objetivo de los primeros tres meses:** reducir considerablemente los gastos impulsivos, evitar el déficit mensual y disminuir la dependencia de las tarjetas de crédito.

> Principio fundamental: ayudar al usuario a tomar mejores decisiones financieras con el mínimo esfuerzo posible. Cada funcionalidad debe justificar la complejidad que introduce.

## 2. Perfil del usuario y problema

Patrones de consumo que la app debe abordar: compras no planificadas en supermercados y tiendas; gasto frecuente en restaurantes, transporte y salidas; compras que podrían posponerse; uso de tarjetas de crédito en cuotas para compras de mayor importe; riesgo de usar crédito para cubrir gastos que el ingreso no sostiene; falta de claridad sobre la capacidad real de gasto antes de comprar.

Sin mensajes culpabilizadores, sin restricciones excesivas y sin procesos complicados.

## 3. Principios de experiencia de usuario

1. **Simplicidad:** las operaciones frecuentes requieren pocos pasos.
2. **Visibilidad:** el dinero disponible es el indicador financiero más importante.
3. **Prevención:** ayudar a reflexionar antes de compras no esenciales.
4. **Rapidez:** registrar un gasto o ingreso en pocos segundos, en la calle y con una mano.
5. **Claridad:** distinguir saldo bancario, dinero disponible y deuda.
6. **Motivación:** mostrar avances y gastos impulsivos evitados sin inventar ahorros.
7. **Consistencia:** experiencia coherente en móvil y escritorio.

## 4. Estado de implementación (2026-12-06)

Todas las specs de la hoja de ruta (§10) están **construidas y verificadas con pruebas automáticas** (`npm run lint`, `npm run test` y `npm run build` en verde). Lo que existe:

- **Base:** autenticación con Clerk (pantallas en español, nombre "Yupi!") y aislamiento por `user_id`; tema oscuro por defecto con claro y sistema; shell responsive con barra inferior en móvil y menú lateral en escritorio.
- **Cuentas y tarjetas** (efectivo, banco, billetera y tarjeta de crédito) con saldo actual calculado, archivar, **calibrar** el saldo, **pagar tarjeta** y ocultar los saldos con el ojo (por dispositivo).
- **Categorías**, **transacciones** (filtros, paginación, lista agrupada por día, detalle) y **transferencias**; registro rápido con el botón "+" y **resumen del día** guardado de una vez e idempotente.
- **Presupuestos mensuales** por categoría y **dinero disponible** (líquido menos deuda de tarjetas menos reservas), con "Estimado", cómo se calculó y lo pendiente en presupuestos.
- **Inicio** orientado a decisiones: dinero disponible, gastos, deuda, presupuestos, evolución del gasto contra el mes anterior, compras evitadas, resumen de la semana y movimientos recientes.
- **Compras evitadas** y **compra consciente** (pausa opcional, recordatorios).
- **Resumen semanal**, **metas de ahorro** simples (en Ahorros) y **guía de primeros pasos**.
- **Identidad:** letras y mascota de Yupi!, página de bienvenida, efectos suaves y confetti al crear un presupuesto, globos de ayuda, cabecera móvil con saludo.
- **PWA instalable** (sin uso sin conexión) y despliegue en Vercel con Neon; migraciones 0000 a 0007 aplicadas.

**Pendiente de tu lado (no es código):** revisar con tu sesión las pantallas nuevas, probar la PWA en un Android y un iPhone reales y, si quieres que Google diga "Yupi", crear las credenciales propias (ver `docs/DEPLOY.md` §10). **Pospuesto:** compras en cuotas con vencimientos e intereses (007a-2).

## 5. Alcance funcional

### 5.1. Dinero disponible — P0 (hecho)

**Como quedó:** dinero líquido − deuda de tarjetas − reservas, siempre marcado como estimado, con el desglose "¿Cómo se calculó?". Con presupuestos muestra lo pendiente en ellos; sin presupuestos, el promedio diario orientativo hasta fin de mes. Lo de abajo es el planteamiento original, más amplio (obligaciones con fechas), que se simplificó (§10).

Será el indicador principal del dashboard. El saldo total de las cuentas no es el dinero que se puede gastar libremente.

Considera: saldos líquidos de efectivo, bancos y billeteras; obligaciones pendientes; pagos de tarjetas que vencen en el período; cuotas de compras financiadas que vencen en el período; reservas personales configuradas.

> Dinero disponible = Dinero líquido − Obligaciones pendientes − Reservas.

El período de planificación llega hasta la próxima fecha de ingreso conocida o, si no existe, hasta la fecha que defina el usuario.

Reglas:

- Las cuentas de crédito (tarjetas) no son dinero líquido.
- Las transferencias no cuentan como ingreso ni gasto.
- No descontar dos veces una misma obligación.
- Mostrar cómo se calculó el importe y qué compromisos lo reducen.
- Mostrar la fecha de última actualización de los saldos.
- Si falta información, indicar que el resultado es **estimado**; nunca presentarlo como un saldo bancario confirmado.

### 5.2. Compras impulsivas evitadas — P1 (hecho)

Registrar una compra que el usuario decidió no hacer o posponer: importe estimado, categoría opcional, fecha, motivo opcional (no necesario, fuera de presupuesto, puedo esperar, otro). **No crea una transacción financiera.**

Dashboard: número e importe de compras evitadas, comparación por períodos y categorías donde más se evitan. El importe **no es dinero ahorrado real**: no incrementa saldos ni el dinero disponible. El usuario puede marcar una compra como evitada definitivamente o solo pospuesta.

### 5.3. Compra consciente — P1 (hecho)

Antes de registrar una compra, una experiencia breve y opcional: ¿es necesaria?, ¿está dentro del presupuesto?, ¿puedo pagarla sin comprometer mis obligaciones? Para compras no esenciales que superen un umbral configurable, ofrecer una pausa de reflexión de 10 minutos o 24 horas.

Reglas: nunca bloquear una compra; no exigir respuestas para registrar un gasto; no mostrar advertencias constantemente; sin mensajes culpabilizadores; configurable y desactivable.

### 5.4. Registro rápido — P0 (hecho)

Botón global "+" accesible desde cualquier sección autenticada con Nuevo gasto, Nuevo ingreso y Transferencia. **Hecho:** botón flotante, menú, acciones del inicio, categorías más usadas, última cuenta, "Guardar y agregar otro", toast. **Pendiente:**

- En móvil, el formulario como **bottom sheet** (hoy es un diálogo centrado); en escritorio sigue siendo diálogo o panel. Se implementa con el diálogo actual, sin dependencia nueva, salvo que se justifique.
- Mantener controles táctiles de al menos 44 px, teclado numérico para el importe y validaciones de integridad en servidor.

### 5.5. Tarjetas de crédito (versión ligera) — P1 (hecho)

Objetivo del usuario: **depender menos de las tarjetas**, sin registrar fechas ni cuotas. Una tarjeta es una cuenta de crédito: **deuda, no dinero disponible**. Todo se deduce de lo que ya se registra: las compras con tarjeta son gastos de la cuenta-tarjeta y el pago es una **transferencia** (nunca un segundo gasto).

Incluye: separar cuentas y tarjetas, mostrar la deuda, escribir la deuda en positivo, el atajo "Pagar tarjeta" y la cifra **Compras con tarjeta este mes** frente al mes anterior. La deuda real (incluidas cuotas que ya tenga el banco) se actualiza **calibrando** la tarjeta con el valor que muestra el banco.

No incluye (se retomaría solo si hace falta): día de cierre y de pago, límite de crédito, compras en cuotas con vencimientos, intereses calculados, pago mínimo y devoluciones asociadas a la compra. No se construye un módulo de préstamos.

### 5.6. Dashboard orientado a decisiones — P0 (hecho)

Orden visual: dinero disponible; próximas obligaciones; gastos del mes; deuda de tarjetas; presupuesto restante; comportamiento de consumo; compras evitadas; últimos movimientos. Los gráficos y reportes detallados van en una sección secundaria. Debe responder rápido: cuánto puedo gastar, cuánto he gastado, si excedo mis límites, qué obligaciones vienen y cómo mejoran mis hábitos.

### 5.7. Resumen financiero semanal — P1 (hecho)

**Como quedó:** página `/weekly` (lunes a domingo, hora de Lima) con el gasto contra la semana anterior hasta el mismo día, ingresos y resultado neto, gasto por día, categorías y compras evitadas. En vez de la evolución del dinero disponible, que no se guarda, muestra el resultado neto.

Total gastado en la semana, comparación con la anterior, categorías con más gasto, compras evitadas y evolución del dinero disponible. Sin notificaciones constantes ni mensajes culpabilizadores.

### 5.8. Metas de ahorro simples — P1 (hecho)

Una meta tiene nombre, monto objetivo, fecha opcional y nota; se le anotan aportes y retiros y se ve el avance. Es **solo un registro**: no mueve saldos ni cambia el dinero disponible. Con fecha sugiere un aporte mensual; sin fecha no proyecta, porque el ingreso puede variar. Las metas complejas siguen fuera del MVP.

### 5.9. Primeros pasos — P1 (hecho)

Guía corta en Ajustes y tarjeta "Empieza aquí" en Inicio: cuentas con saldo, categorías, presupuesto del mes, registro diario y, plegado, lo opcional (metas, tarjetas, calibrar o transferir). El avance se calcula con los datos existentes y no se guarda nada.

### 5.10. Identidad, página de bienvenida y PWA — P1 (hecho)

Letras y mascota de Yupi! en SVG, página de bienvenida con ejemplos reales de las tarjetas, cabecera con las letras, efectos con animaciones que respetan "menos movimiento", confetti al crear un presupuesto y app instalable. Detalle en `docs/design/yupi-brand.md` y en las specs 011, 018c y 018d.

## 6. Navegación principal

Cuatro destinos más Ajustes, y el botón "+" siempre disponible (móvil: barra inferior; escritorio: menú lateral):

- **Inicio:** dinero disponible, resumen de la semana y lo demás del panel.
- **Movimientos:** pestañas Transacciones y Transferencias.
- **Ahorros:** pestañas Cuentas (cuentas y tarjetas, con calibración) y Metas.
- **Análisis:** presupuestos del mes.
- **Ajustes:** Resumen semanal, Primeros pasos, Categorías, Compras evitadas, Compra consciente e Instalar la app.

La cabecera móvil lleva el saludo a la izquierda, las letras "Yupi!" al centro y los botones de tema y cuenta a la derecha.

## 7. Stack

Se mantiene el stack actual. No introducir dependencias nuevas sin justificarlas. Se queda en **npm** (decidido; no migrar a pnpm). No se usa Supabase.

| Área | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript strict |
| UI | Tailwind v4 + shadcn/ui (`base-nova`, Base UI) |
| Auth | Clerk (`@clerk/nextjs`) |
| Base de datos | Neon (Postgres serverless) |
| ORM / migraciones | Drizzle ORM + drizzle-kit |
| Validación | Zod v4 |
| Datos en cliente | TanStack Query v5 |
| Formularios | react-hook-form + resolver de Zod |
| Avisos | sonner |
| Tests | Vitest + React Testing Library (PGlite para la base) |

## 8. Principios técnicos y financieros

1. **Dinero en enteros.** Montos en céntimos (`bigint`), nunca float; formato `S/ 1,234.50` solo en presentación.
2. **Aislamiento por usuario.** Toda consulta filtra por `user_id` obtenido de `auth()` en el servidor; nunca se confía en un id del cliente.
3. **Validación en tres capas.** Zod en el borde, reglas de negocio en el servicio y restricciones de la base (`CHECK`, claves compuestas).
4. **Fechas.** Día calendario (`date`) interpretado en `America/Lima`; auditoría en `timestamptz`.
5. **Integridad en la base.** Claves foráneas, restricciones únicas e índices por `(user_id, date)`.
6. **Responsive y dark siempre.** Criterios de aceptación a 360, 768 y 1280 px, sin scroll horizontal, solo tokens semánticos de color. Lección aprendida: en una cuadrícula, los elementos con texto largo necesitan `min-w-0` para que `truncate` funcione.
7. **Código mantenible.** Lógica en hooks, componentes reutilizables y errores controlados (`docs/SETUP.md §2`).
8. **Secretos fuera del repo.** Solo en `.env.local` y en las variables del hosting.

Reglas financieras adicionales (v0.2):

- Las transferencias no alteran el gasto ni el ingreso consolidado.
- Las compras con tarjeta no se duplican al pagar la tarjeta.
- Los gastos evitados no generan movimientos financieros.
- Los **ajustes de saldo** no aparecen como ingresos ni gastos ordinarios.
- Los cálculos de dinero disponible son reproducibles y explicables, y no descuentan dos veces una obligación ya contabilizada.
- Toda operación financiera mantiene consistencia ante errores o reintentos.

## 9. Seguridad y privacidad

- Los datos financieros pertenecen solo a su usuario; las consultas se ejecutan en servidor.
- Validar todos los importes y relaciones.
- No almacenar contraseñas bancarias; las integraciones bancarias futuras usarán conexión autorizada y consentimiento.
- No exponer saldos ni movimientos en logs públicos.

## 10. Roadmap y orden de ejecución

La numeración conserva los identificadores del v0.2 y añade letras para lo nuevo. La columna **Orden** es el orden recomendado de construcción.

| Orden | Spec | Descripción | Prioridad | Estado |
|---|---|---|---|---|
| — | 001, 001b, 001c | Auth, tema y layout, login con carrusel | — | Hecha |
| — | 002 a 005 | Base de datos, cuentas y categorías, transacciones, transferencias | — | Hecha |
| — | 006 | Acciones rápidas | P0 | Hecha |
| 1 | 006b | Navegación a 4 destinos y formularios como bottom sheet en móvil | P0 | Hecha |
| 2 | 007 | Calibración de saldos (ajuste, fuera de ingresos y gastos) | P0 | Hecha |
| 3 | 007a-1 | Tarjetas de crédito (versión ligera): deuda, totales líquido y deuda, compras con tarjeta del mes, pagar tarjeta; sin fechas ni cuotas | P1 | Hecha |
| 4 | 012 | Base visual con Artifact Design (prompt en `docs/design/`, spec 012-ui-foundation): tokens, componentes y pantallas existentes, sin cambiar el comportamiento | — | Hecha |
| — | 007a-2 | Compras en cuotas, vencimientos, intereses y devoluciones | — | Pospuesta (solo si se necesita) |
| 5 | 008 | Presupuestos mensuales por categoría | P1 | Hecha |
| 6 | 009a | Dinero disponible (fórmula, explicación, reservas, obligaciones) | P0 | Hecha |
| 7 | 009 | Dashboard orientado a decisiones | P0 | Hecha |
| — | 017 | Dashboard: presupuestos en el dinero disponible y evolución del gasto (spec 017-dashboard-insights) | P1 | Hecha (falta tu revisión con sesión) |
| 8 | 010 | Endurecimiento y despliegue en Vercel + Neon | P0 | Hecha |
| 9 | 010a | Compras impulsivas evitadas | P1 | Hecha |
| 10 | 010c | Compra consciente | P1 | Hecha (migración 0005 aplicada) |
| 11 | 010b | Resumen financiero semanal (página `/weekly`; en vez de la evolución del dinero disponible, que no se guarda, muestra el resultado neto) | P1 | Hecha (falta tu revisión con sesión) |
| 12 | 011 | PWA | — | Hecha (falta probar en teléfonos reales) |
| 13 | 018a | Ocultar el saldo disponible y detalle de movimientos y transferencias en modal | P1 | Hecha |
| 14 | 018b | Registro resumido del día por cuenta (guardado atómico e idempotente) | P1 | Hecha (migración 0006 aplicada) |
| 14b | 018d | Globos de ayuda, ojo en Cuentas, destino "Ahorros" (antes Cuentas) y saludo en la cabecera | P1 | Hecha (falta tu revisión con sesión) |
| 14c | 019 | Metas de ahorro simples (pestaña Metas en Ahorros: meta, aportes, avance y ritmo sugerido; sin mover dinero) | P1 | Hecha (migración 0007 aplicada; falta tu revisión con sesión) |
| 15 | 018c | Identidad de Yupi: mascota, inicio, efectos, confetti y renovación de Movimientos (referencia: captura local de Zieflow) | P1 | Hecha (falta tu revisión con sesión) |
| — | refactor | Refactorizar el código existente según `docs/refactor-nextjs-neon.md` y limpiar `docs/pending-fixes.md` (spec 020) | P1 | Hecha (spec 020; queda un resto de F5) |
| 16 | 021 | Guía de primeros pasos: el orden para una persona nueva, en Ajustes y como tarjeta en Inicio, con el progreso calculado de sus datos | P1 | Hecha (falta tu revisión con sesión) |
| 17 | 022 | Presupuesto del mes de una sola vez: formulario como el resumen del día, con las categorías recomendadas y el total debajo | P1 | Hecha (falta tu revisión con sesión) |
| 18 | 023 | El cerdito en la app (vacíos, títulos, globos, aviso de compra grande), sus animaciones y el sidebar como el móvil | P1 | Hecha (falta tu revisión con sesión) |
| 19 | 024 | Preguntas frecuentes (tabla `faq_entries`, 10 preguntas), poses del cerdito con dinero y con gafas y gorra, y cerdito en Evolución del gasto | P1 | Hecha (migración 0008 sin aplicar a Neon; falta tu revisión con sesión) |
| 20 | 025 | Páginas públicas de privacidad y condiciones (`/privacy`, `/terms`) | P1 | Hecha |
| 21 | 026 | Eliminar mi cuenta desde Ajustes (datos en Neon y usuario en Clerk) | P1 | Hecha (falta tu revisión con una cuenta de prueba) |
| 22 | 027 | Día de inicio del período (solo la tarjeta Balance del período), recordatorio y selector violeta en el resumen del día, saldos negativos con casilla, Tarjeta de crédito, límite de meses de presupuestos y barra de totales | P1 | Hecha (migración 0010 aplicada; falta tu revisión con sesión) |
| 23 | 028a | Alcancía respaldada por cuenta real, con dos modos a elegir (A simple y B con historial de cierres), cierre del período y campana | P1 | Hecha (migración 0013 sin aplicar; falta tu revisión con sesión) |
| 24 | 028b | Metas de ahorro respaldadas por la Alcancía (asignaciones; migrar aportes y retiros de la spec 019) | P2 | Hecha (migraciones 0018 y 0019 sin aplicar; falta tu revisión con sesión) |
| 25 | 029 | Color de las cuentas (migración 0012), selector de cuenta con botones (más usadas primero) en todos los formularios, categorías con botones al editar y texto de ayuda en Nueva cuenta | P1 | Hecha (migración 0012 sin aplicar; falta tu revisión con sesión) |
| 26 | 030 | Glosario en Ajustes (tabla y migración, cerditos animados), total al filtrar movimientos junto al título de Filtros y campana siempre visible | P1 | Hecha (migración 0014 sin aplicar; falta tu revisión con sesión) |
| 27 | 031 | Alcancía virtual: apartar un importe sin mover dinero entre cuentas (reservar y liberar), descuenta del disponible y funciona con el cierre del período | P1 | Hecha (migraciones 0015 y 0016 sin aplicar; falta tu revisión con sesión) |

Cambios respecto al v0.2: se añade 006b, que el v0.2 pide (navegación) pero no numera; las tarjetas pasan a una **versión ligera** (007a-1: sin fechas, límite ni cuotas, porque el usuario no quiere registrar ese detalle) y las cuotas (007a-2) quedan pospuestas; la spec 009a (dinero disponible) se construye **antes** que el dashboard, porque este lo muestra primero; y la compra consciente recibe el id 010c, porque el v0.2 no le asigna uno.

Dinero disponible simplificado (009a): **dinero líquido − deuda total de tarjetas − reservas**, sin fechas de vencimiento ni cuotas, siempre marcado como estimado. Las reservas se resuelven con un interruptor por cuenta ("incluir en dinero disponible"), por ejemplo para la cuenta de emergencia.

## 11. Decisiones tomadas y abiertas

**Tomadas** (con aprobación del usuario, en cada spec):

1. **Ajustes de saldo (007):** transacciones con categorías de sistema; no entran en ingresos, gastos ni presupuestos y no se editan.
2. **Liquidez de las cuentas:** se deriva del tipo; las tarjetas no tienen campos propios (sin cierre, vencimiento ni límite).
3. **Obligaciones pendientes:** el dinero disponible resta solo la deuda total de tarjetas y las reservas, sin fechas ni cuotas.
5. **Compra consciente:** umbral y pausa (10 minutos o 24 horas) configurables por usuario, en `user_settings`.
6. **Bottom sheet:** el diálogo propio, sin librería de drawer.
7. **Categorías y ajustes:** viven en Ajustes.

**Abiertas:**

4. **Período de planificación:** hoy es el mes calendario. Falta decidir si el usuario puede elegir el día de inicio (por ejemplo el día de cobro) o una fecha de próximo ingreso.
8. **Configuraciones de usuario nuevas:** primer día de la semana, ocultar saldo por defecto en la cuenta, cuenta predeterminada, colchón mínimo y exportar o borrar datos (ideas, sin spec).
9. **Alcancía y cierre de período (028):** decisiones de producto aprobadas y documentadas; implementación pendiente. La función será opcional y, si se activa, exigirá una cuenta real como Alcancía. La Opción C de entonces pasó a llamarse modo B y se elige por configuración (spec 028a).

## 12. Fuera del MVP

Multimoneda; integración bancaria automática y scraping de banca móvil; metas de ahorro complejas (las metas simples sí están, spec 019); préstamos y amortizaciones avanzadas; cuentas compartidas y organizaciones; inteligencia artificial para recomendaciones; notificaciones push constantes; aplicación móvil nativa; sincronización offline compleja; importación y exportación; adjuntos.

## 13. Criterios de éxito

Durante los primeros tres meses evaluar: porcentaje de gastos registrados; frecuencia de uso del registro rápido; evolución del gasto impulsivo; número e importe de compras evitadas; diferencia entre el dinero disponible estimado y los saldos reales; reducción de gastos financiados con nuevas compras en cuotas; capacidad de terminar los meses sin déficit.

El objetivo no es aumentar el tiempo de uso, sino mejorar la situación financiera del usuario.

## 14. Después del MVP: app móvil

Sin fecha; primero se termina el MVP web.

1. **PWA (hecha, spec 011):** instalable desde el navegador con icono y pantalla completa, en Android y iPhone, sin uso sin conexión. Falta la prueba en teléfonos reales.
2. **Envoltura nativa (Capacitor):** permite publicar en tiendas, pero Apple suele rechazar webs envueltas.
3. **App nativa con Expo:** mejor experiencia, pero exige reescribir la interfaz y exponer una API (hoy se usan server actions, que sirven solo a la web). Los servicios ya están separados de la interfaz, así que se podrían exponer como route handlers. Solo si hacen falta widgets, notificaciones o uso sin conexión.

## 15. Referencia: proyecto previo

`../app-finanzas` es un prototipo solo-frontend (dashboard, budget, transactions, categories) sin auth ni base de datos. Se usa como **fuente de UI a migrar** (componentes en inglés, `kebab-case`, dentro de `src/modules/*`), no como base de código.

---

**Principio final del producto:** una buena aplicación financiera no es la que permite registrar más información, sino la que ayuda a tomar mejores decisiones con menos esfuerzo.
