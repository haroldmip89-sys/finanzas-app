# El cerdito en la app, animado, y el sidebar como el móvil

Estado: hecha (falta la revisión del usuario con sesión)

## Objetivo

Cumplir lo que dice `docs/design/yupi-brand.md` y todavía no está en la app: el cerdito **durmiendo en los estados vacíos**, el cerdito **pequeño y decorativo** en algunos títulos y modales, y las **animaciones por partes** para las que se dibujó con `data-part`. Además, el **sidebar de escritorio** pasa a ser igual a la barra superior del móvil: las letras "Yupi!" (imagen) y debajo "Hola, Nombre". Todo queda documentado en `docs/design/yupi-brand.md`.

Referencias: `docs/design/yupi-brand.md`, specs 017 (marca), 022, `docs/refactor-nextjs-neon.md`.

## Por qué el cerdito está dibujado en partes

Cada parte del SVG lleva `data-part` (`head`, `ears`, `eyes`, `mouth`, `arms`, `extras`, `shadow`, `body`...) para poder **moverla con CSS** sin cambiar el dibujo ni cargar una librería de animación: parpadear, mover una oreja, subir los brazos, hacer flotar las "z", caer el confeti. Hoy el cerdito no tiene ninguna animación; esta spec las añade.

## Decisiones (con mi recomendación)

1. **Estados vacíos:** `EmptyState` muestra el cerdito **durmiendo** (96 px) en lugar del círculo con icono. Se quita la prop `icon` y sus llamadas. Cubre: Cuentas, Categorías, Metas, Transacciones, Transferencias, Presupuestos, Compras evitadas, Resumen semanal, Movimientos recientes del inicio y los vacíos dentro de diálogos. El texto y los botones no cambian.
2. **Títulos y modales, pequeño y decorativo (28–32 px, sin etiqueta, oculto a lectores de pantalla):**
   - `PageHeader` recibe una prop opcional `pose` y dibuja el cerdito a la izquierda del título, solo desde 640 px (en móvil no se muestra, para no robar ancho).
   - Cabecera de los diálogos principales (resumen del día, presupuesto del mes, nueva transacción, transferencia, calibración, compra evitada): el cerdito pequeño junto al título, con la pose que dice la tabla.
   - Nunca tapa una cifra ni un botón.
3. **Poses por lugar** (cambios pedidos por el usuario al aprobar): **pensando dentro de los globos de información** (`InfoTip`, 40 px); **preocupada en el aviso de compra grande** (`LargePurchaseHint`, cuando el gasto supera el límite que la persona fijó en Compra consciente, 100 S/ en su caso); feliz en Inicio, Presupuestos y los diálogos de registrar; celebrando en Metas, Compras evitadas y el resumen del día; durmiendo en los vacíos.
4. **Animaciones del cerdito (solo CSS, sobre `data-part`):**
   - Todas: respiración suave del cuerpo (`body`, escala mínima) y sombra (`shadow`) que la acompaña.
   - Feliz: parpadeo de los ojos cada pocos segundos y el brazo levantado que saluda.
   - Celebrando: brazos que suben y bajan, y confeti (`extras`) que titila.
   - Pensando: el "?" sube y baja.
   - Preocupada: la gota resbala.
   - Durmiendo: las "z" suben y se desvanecen en bucle.
   - Se activan solo si el cerdito mide 40 px o más (en 28 px, el de los títulos, queda quieto para no ser invasivo) y se apagan con `prefers-reduced-motion` (ya existe la regla global).
5. **Sidebar de escritorio igual al móvil:** arriba la imagen de las letras `YupiWordmark` (en el riel de 88 px se usa la versión que quepa) y debajo el saludo "Hola" + nombre (`Greeting`, el mismo componente de la barra superior). Se quita `BrandLogo` del sidebar si queda sin uso.
6. **Documentación:** se añade a `yupi-brand.md` una sección "Animaciones y efectos" con los efectos globales (`fx-*`, transición de página, confeti) y las animaciones del cerdito por pose, y se actualiza la tabla de dónde se usa cada pose.

## Alcance

- Incluye: `EmptyState` con cerdito; prop `pose` en `PageHeader`; cerdito pequeño en las cabeceras de diálogo indicadas; CSS de animación por `data-part`; sidebar con letras y saludo; sección en `yupi-brand.md`; tests.
- No incluye: cerdito en el móvil dentro de los `PageHeader`, nuevas poses, sonidos, ni cambios de base de datos.

## Reglas

- Solo tokens y CSS en `globals.css`; los colores del cerdito ya son de marca. Decorativo siempre (`aria-hidden`).
- Textos en constantes, lógica en hooks, componentes que solo dibujan (`docs/refactor-nextjs-neon.md`).
- `EmptyState`, `PageHeader` y la cabecera de diálogo se extienden con una prop (D10), no se duplican.

## Archivos (previstos)

- `src/components/shared/mascot.tsx` (clases de animación), `src/app/globals.css`, `empty-state.tsx`, `page-header.tsx`, una cabecera de diálogo con cerdito en `components/shared`.
- `src/modules/shell/components/app-sidebar.tsx`, `greeting.tsx` (variante para el sidebar).
- Páginas y diálogos que usan `EmptyState` o `PageHeader`; `docs/design/yupi-brand.md`.

## Criterios de aceptación

- Todo estado vacío muestra el cerdito durmiendo con sus "z" en movimiento.
- Los globos de información llevan el cerdito pensando y el aviso de compra grande, el preocupado.
- Los títulos y diálogos indicados llevan el cerdito pequeño, quieto y sin etiqueta; en móvil los `PageHeader` no lo muestran.
- Con `prefers-reduced-motion` nada se mueve.
- El sidebar muestra las letras y debajo "Hola, Nombre", igual que el móvil, en el riel y en el menú completo; el enlace lleva al inicio.
- La documentación lista los efectos y las animaciones.
- `npm run lint`, `npm run test` y `npm run build` en verde.

## Tests requeridos

- `EmptyState`: muestra el cerdito durmiendo, sin etiqueta.
- `PageHeader`: con `pose` dibuja el cerdito; sin ella, no.
- Cabecera de diálogo: cerdito decorativo junto al título.
- Sidebar: letras y saludo con nombre, enlace al inicio.
- `Mascot`: las partes animadas existen por pose.

## Decisiones aprobadas

- Apruebo con dos cambios: el cerdito **pensando** va dentro de los globos de información y el **preocupado** en el aviso de compra por encima del límite (100 soles).
