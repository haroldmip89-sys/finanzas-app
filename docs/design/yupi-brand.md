# Marca Yupi

Decisiones de identidad de la spec 018c-1. El Artifact "Marca Yupi" muestra las letras y las poses.

## Letras

- Archivo: `public/brand/yupi-letras.svg` (vectorizado desde `docs/design/Yupi! - Letras.png`, sin fondo, tres tintas: blanco, tinta `#331660` y naranja `#FDA43E`).
- La sombra violeta **no** va en el dibujo: se añade con `filter: drop-shadow(...)` y tokens, para que se adapte al tema claro y oscuro.
- Para volver a vectorizar: `vtracer` sobre una copia con solo esas tres tintas; se descarta el rectángulo de fondo.

## Mascota

- Componente `src/components/shared/mascot.tsx`, prop `pose`: `happy`, `celebrating`, `thinking`, `worried`, `sleeping`.
- Dibujo plano con degradados suaves; rosa del icono actual y tinta `#331660` en ojos y boca. Cada parte lleva `data-part` (head, ears, eyes, mouth, arms...) que `globals.css` anima con CSS (ver "Animaciones y efectos").
- Decorativa por defecto (oculta a lectores de pantalla); con `label` es una imagen con nombre.

| Pose | Dónde se usa |
|---|---|
| Feliz | Cabecera de Inicio, Presupuestos y Resumen semanal; títulos de nueva transacción, transferencia, calibrar saldo y presupuesto del mes |
| Celebrando | Cabecera de Metas y Compras evitadas; títulos del resumen del día, de compra evitada y de Nueva meta / aporte; guía de primeros pasos; confeti al crear un presupuesto |
| Pensando | Dentro de los globos de información (`InfoTip`) |
| Preocupada | Aviso de compra grande (cuando el gasto supera el límite de Compra consciente) |
| Durmiendo | Todos los estados vacíos (`EmptyState`) |

Tamaños: 96 px en estados vacíos, 40 px en globos y avisos, 32 px en cabeceras de página (solo desde 640 px) y 28 px a la derecha de los títulos de diálogo (el único tamaño pequeño que se anima, con `animated`; así el título no se mueve y la X de cerrar queda donde está). El cerdito es siempre decorativo y nunca tapa una cifra ni un botón.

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
