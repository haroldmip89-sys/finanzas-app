# Marca Yupi

Decisiones de identidad de la spec 018c-1. El Artifact "Marca Yupi" muestra las letras y las poses.

## Letras

- Archivo: `public/brand/yupi-letras.svg` (vectorizado desde `docs/design/Yupi! - Letras.png`, sin fondo, tres tintas: blanco, tinta `#331660` y naranja `#FDA43E`).
- La sombra violeta **no** va en el dibujo: se añade con `filter: drop-shadow(...)` y tokens, para que se adapte al tema claro y oscuro.
- Para volver a vectorizar: `vtracer` sobre una copia con solo esas tres tintas; se descarta el rectángulo de fondo.

## Mascota

- Componente `src/components/shared/mascot.tsx`, prop `pose` (lista en `src/lib/mascot-poses.ts`): `happy`, `celebrating`, `thinking`, `worried`, `sleeping`, `rich` (con dinero) y `cool` (gafas de sol y gorra).
- Dibujo plano con degradados suaves; rosa del icono actual y tinta `#331660` en ojos y boca. Cada parte lleva `data-part` (head, ears, eyes, mouth, arms...) que `globals.css` anima con CSS (ver "Animaciones y efectos").
- Decorativa por defecto (oculta a lectores de pantalla); con `label` es una imagen con nombre.

| Pose | Dónde se usa |
|---|---|
| Feliz | Cabecera de Inicio, Presupuestos y Resumen semanal; títulos de nueva transacción, transferencia, calibrar saldo y presupuesto del mes |
| Celebrando | Cabecera de Metas y Compras evitadas; títulos del resumen del día, de compra evitada y de Nueva meta / aporte; guía de primeros pasos; confeti al crear un presupuesto |
| Pensando | Dentro de los globos de información (`InfoTip`) |
| Preocupada | Aviso de compra grande (cuando el gasto supera el límite de Compra consciente) |
| Durmiendo | Todos los estados vacíos (`EmptyState`) |
| Con dinero (`rich`) | Cabecera de la guía de primeros pasos; preguntas frecuentes sobre dinero |
| Gafas y gorra (`cool`) | Guía de primeros pasos cuando lo esencial está listo; cabecera de Preguntas frecuentes |

Cada pregunta frecuente lleva la pose que dice su columna `pose` en la tabla `faq_entries` (32 px). La tarjeta "Evolución del gasto" de Inicio lleva el cerdito a la derecha (48 px): celebrando si gastas menos que el mes anterior, preocupado si gastas más, feliz si igual y durmiendo si aún no hay gastos.

Tamaños: 96 px en estados vacíos, 40 px en globos y avisos, 32 px en cabeceras de página (solo desde 640 px) y 28 px a la derecha de los títulos de diálogo (el único tamaño pequeño que se anima, con `animated`; así el título no se mueve y la X de cerrar queda donde está). El cerdito es siempre decorativo y nunca tapa una cifra ni un botón.

## Alcancía virtual

- Dos tarjetas para elegir el modo en `/piggy` (los movimientos se abren como modal al tocar la tarjeta dorada, últimos 15) (borde dorado y fondo dorado suave en la elegida). La tarjeta dorada de Ahorros → Cuentas en modo virtual muestra "Reserva virtual", el saldo apartado y los botones Reservar (con brillo) y Liberar.
- Cerditos: con dinero al reservar, feliz al liberar, preocupado (32 px) en la nota "Lo reservado supera tu dinero líquido", durmiendo en la lista vacía de movimientos.

## Alcancía y metas

- La tarjeta dorada muestra "En metas" y "Libre" cuando hay dinero asignado, y una nota con el cerdito preocupado si lo asignado supera el dinero de la Alcancía.
- El diálogo de aportes ofrece "Desde la Alcancía" / "Sin descontar de la Alcancía" (y "Devolver a la Alcancía" / "Solo registrar el retiro") con las mismas pestañas del aporte y el retiro.

## Glosario y acordeón con cerdito

- `PigAccordion` (compartido): título con un cerdito animado de 32 px a la izquierda, una respuesta abierta a la vez. Lo usan Preguntas frecuentes (`cool` en la cabecera) y el Glosario (`thinking` en la cabecera); cada término lleva la pose de la tabla.
- **Total de los filtros:** una línea corta junto al título "Filtros", en `text-foreground`, solo con filtros activos; no cambia la altura del contenedor.

## Alcancía

- **Ilustración** (`PiggyBankArt`, SVG decorativo): una alcancía rosa con degradados, con una moneda que cae por la ranura (animada desde 40 px, quieta con `prefers-reduced-motion`). Va en la página de la Alcancía y en su tarjeta de Ahorros → Cuentas.
- **Cerditos:** con dinero (`rich`) en la cabecera de `/piggy` y en Reservar; celebrando en un cierre con balance positivo; pensando en uno con balance cero o negativo (tono calmado); durmiendo en la campana vacía.

## Colores de las cuentas

Cada cuenta tiene un color de referencia (spec 029), una clave de una paleta fija de 8: violeta (por defecto, el de la marca), azul, turquesa, verde, ámbar, naranja, rojo y rosa. Son tokens `--account-*` y `--account-*-foreground` en `globals.css`, con valores para tema claro y oscuro y contraste de texto mayor a 4.5:1. Se ven en los botones de cuenta de todos los formularios (el seleccionado se pinta con el color; los demás llevan un punto), en las muestras del formulario de cuenta y en el icono de la lista de Cuentas. Las cuentas más usadas en los últimos 90 días salen primero.

## Tarjetas de Inicio y colores de los botones

- **Dinero disponible:** fondo con degradado violeta a celeste (`surface-money-from` a `surface-money-to`) y el cerdito con gafas y gorra (`cool`, 64 px) a la derecha del importe.
- **Balance del mes** (Movimientos y página de bienvenida): fondo rosa con degradado (`surface-pink-from` a `surface-pink-to`), el cerdito con dinero (`rich`, 56 px) a la derecha, Ingresos en verde (`income`) y Gastos en rojo (`destructive`). Ambos fondos son tokens con valores para tema claro y oscuro.
- **Botones grandes de Inicio** (los mismos del menú "+"): borde y letra del color de su función.

| Botón | Color (token) |
|---|---|
| Nuevo gasto | Rojo (`destructive`) |
| Nuevo ingreso | Verde (`income`) |
| Transferir | Violeta (`primary`) |
| Calibrar saldos | Azul (`info`) |
| Evaluar compra | Ámbar (`warning`); solo si la compra consciente está activa |
| Resumen diario | Rosa (`debt`) |

## Animaciones y efectos

Todo se apaga con `prefers-reduced-motion` (regla global en `globals.css`) y usa solo tokens.

### El cerdito (`.mascot-animated`)

Se anima desde 40 px (`MASCOT_ANIMATION_MIN_SIZE`); por debajo queda quieto, salvo con la prop `animated` (títulos de diálogo). Es CSS puro sobre las partes `data-part`.

| Pose | Qué se mueve |
|---|---|
| Todas | Cuerpo (`body`) respira; sombra (`shadow`) se ensancha con él |
| Feliz | Brazos (`arms`) saludan; una oreja (`ears`) se mueve de vez en cuando |
| Celebrando | Brazos suben y bajan; confeti (`extras`) titila |
| Pensando | Parpadeo (`eye`); el "?" (`extras`) sube y baja |
| Preocupada | Parpadeo; la gota (`extras`) resbala y se desvanece |
| Con dinero | Brazo que saluda con el billete; las monedas (`extras`) suben y se desvanecen |
| Gafas y gorra | Las gafas (`eyes`) bajan a la nariz cada pocos segundos; la gorra (`extras`) cabecea |
| Durmiendo | Las "z" (`extras`) suben y se desvanecen |

### Efectos de la interfaz (`fx-*`)

| Efecto | Qué hace | Dónde |
|---|---|---|
| `fx-page-right` / `fx-page-left` / `fx-page-fade` | Transición entre páginas (adelante, atrás, misma) | `PageTransition`, todas las pantallas de la app |
| `fx-stagger` | Los hijos aparecen escalonados | Panel de Inicio |
| `fx-card` | Borde con degradado que gira | Dinero disponible, resumen de Transacciones |
| `fx-ring` | Aro que gira | Botón flotante "+" |
| `fx-shine` | Destello que cruza el botón | Botón principal de cada lista, "Nuevo", guía, hero |
| `fx-pop` | Rebote al activarse | Ítem activo del menú |
| `fx-pulse` / `fx-glow` | Latido y sombra que cambia de color | Imagen del hero de la landing |
| `fx-scroll-reveal` | Aparece al hacer scroll (si el navegador lo soporta) | Secciones de la landing |

Además: `celebrate()` (`src/lib/confetti.ts`) lanza confeti al crear un presupuesto (no al editar); los diálogos, menús y selectores usan `tw-animate-css` (`animate-in/out`); los skeletons usan `animate-pulse`.

## Paleta de marca

| Nombre | Valor | Uso |
|---|---|---|
| Violeta Yupi | `#8B5CF6` | Acento y sombra de las letras |
| Tinta | `#331660` | Contorno de las letras, ojos y boca |
| Rosa cerdito | `#FF8FB0` | Mascota |
| Naranja | `#FDA43E` | "!" y subrayado de las letras, detalles |
| Logro | `#34D399` | Confetti y avances |
| Aviso suave | `#38BDF8` | Gota de la pose preocupada |

La app usa sus tokens semánticos; estos valores son de la marca (mascota y letras), no sustituyen a los tokens.

## Voz

- Cercana y calmada, sin culpa por lo que se gastó.
- Celebra lo logrado.
- Frases cortas y concretas.
- La mascota acompaña: nunca tapa una cifra ni un botón.

## Icono

El icono actual del cerdito (`src/app/icon.png`) se conserva para el favicon y la futura PWA.
