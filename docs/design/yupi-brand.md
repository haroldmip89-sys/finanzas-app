# Marca Yupi

Decisiones de identidad de la spec 018c-1. El Artifact "Marca Yupi" muestra las letras y las poses.

## Letras

- Archivo: `public/brand/yupi-letras.svg` (vectorizado desde `docs/design/Yupi! - Letras.png`, sin fondo, tres tintas: blanco, tinta `#331660` y naranja `#FDA43E`).
- La sombra violeta **no** va en el dibujo: se añade con `filter: drop-shadow(...)` y tokens, para que se adapte al tema claro y oscuro.
- Para volver a vectorizar: `vtracer` sobre una copia con solo esas tres tintas; se descarta el rectángulo de fondo.

## Mascota

- Componente `src/components/shared/mascot.tsx`, prop `pose`: `happy`, `celebrating`, `thinking`, `worried`, `sleeping`.
- Dibujo plano con degradados suaves; rosa del icono actual y tinta `#331660` en ojos y boca. Cada parte lleva `data-part` (head, ears, eyes, mouth, arms...) para animarla con CSS más adelante.
- Decorativa por defecto (oculta a lectores de pantalla); con `label` es una imagen con nombre.

| Pose | Dónde se usa |
|---|---|
| Feliz | Inicio y bienvenida |
| Celebrando | Presupuesto cumplido, meta lograda, compra evitada |
| Pensando | Compra consciente |
| Preocupada | Errores y avisos, en tono calmado |
| Durmiendo | Estados vacíos |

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
