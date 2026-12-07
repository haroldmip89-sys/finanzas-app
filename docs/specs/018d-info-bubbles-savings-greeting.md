# Globos de ayuda, ojo en cuentas, destino Ahorros y saludo en la cabecera

Estado: hecha (falta tu revisión con sesión)

## Objetivo

Cuatro ajustes de interfaz pedidos por el usuario, sin cambiar la lógica financiera:

1. **Globos de ayuda:** los textos explicativos largos se abren desde un icono de información como un globo flotante, en vez de empujar el resto de la tarjeta hacia abajo.
2. **Ojo para ocultar saldos en Cuentas**, igual que en el dinero disponible.
3. **El destino "Cuentas" del menú pasa a llamarse "Ahorros"**: ahí vivirán Cuentas y Metas (pestañas como Movimientos; Metas es una spec aparte).
4. **Cabecera móvil con saludo** "Hola, <primer nombre>" (con "Hola" pequeño) en lugar del logo y "Yupi!". La imagen del cerdito Yupi en la cabecera queda para la spec 018c, cuando exista la mascota.

Se hace antes de 018c. Referencias: specs 009a (dinero disponible), 018a (ocultar saldo), 007a-1 (tarjetas), 018c (mascota).

## Decisiones (con mi recomendación)

1. **Componente `InfoTip`** compartido (`src/components/shared`): botón de 44 px con icono `Info`, `aria-label` descriptivo, y un globo (popover de shadcn sobre Base UI, sin dependencia nueva) que se abre y se cierra **al hacer clic**, no al pasar el cursor. Se cierra también con clic fuera y con Escape. Texto pequeño (12 a 13 px), ancho máximo para 360 px, flotante sobre el contenido.
2. **Dónde se usa:**
   - "Estimado" en la tarjeta de dinero disponible: la etiqueta se conserva y el clic abre el globo con la explicación (hoy se abre dentro de la tarjeta y empuja el contenido). Texto más pequeño.
   - Nota del "Balance del período" en Movimientos: "Los ajustes de saldo no se cuentan en estos totales." pasa a un icono de información junto al título.
   - Ayuda del saldo inicial en "Nueva cuenta" ("Lo que tienes hoy en esta cuenta…") y la del interruptor "Incluir en dinero disponible": pasan a icono de información junto a su etiqueta.
   - Los errores de formulario y los avisos importantes **no** pasan a globo: siguen visibles.
3. **Ojo en Cuentas:** se reutiliza la preferencia de ocultar saldo (por dispositivo, ya existente). El hook y la constante se mueven a `src/lib` o `components/shared` (un módulo no importa de otro, regla D8). Con el ojo activo se ocultan los saldos de las cuentas, el dinero líquido, la deuda y las compras con tarjeta; el mismo estado se comparte con la tarjeta de dinero disponible.
4. **El destino "Cuentas" del menú pasa a llamarse "Ahorros"** (decidido por el usuario). Ahí vivirán dos pestañas, como Movimientos: **Cuentas** (lo de hoy, con los cambios de esta spec) y **Metas** (spec nueva y aparte: metas de ahorro simples). La ruta sigue siendo `/accounts`; solo cambia el nombre y el icono del destino (hucha). "Ahorros" no es un destino nuevo: reemplaza a "Cuentas".
5. **La franja de pestañas llega con la spec de Metas:** una sola pestaña no tiene sentido, así que en esta spec "Ahorros" muestra la página de cuentas como hoy, con título "Ahorros" y sección "Cuentas". Cuando se implemente Metas se generaliza `MovementsTabs` (regla D9) y se añade la franja Cuentas | Metas. No se crea la vista de cuentas apartadas.
6. **Saludo:** solo en la barra superior móvil. En escritorio la barra lateral conserva el logo. El nombre sale de Clerk en el cliente (`useUser`), solo el primer nombre; sin nombre se muestra "Hola" solo. No se registra en logs ni se envía a otros servicios. El enlace sigue llevando a Inicio.

## Alcance

- Incluye: `InfoTip` y su uso en los cuatro textos de arriba (con constantes de texto en `constants/`); mover la preferencia de ocultar saldo a código compartido y usarla en la página de cuentas; renombrar el destino "Cuentas" a "Ahorros" (menú móvil y de escritorio, título de la página, `metadata`); saludo en `TopBar`; tests.
- No incluye: Metas y la franja de pestañas (spec nueva); aportes o cambios al interruptor; la mascota en la cabecera (018c); migraciones.

## Reglas

- Accesibilidad: el globo es un `dialog`/`popover` con foco gestionado; el botón expone `aria-expanded`; el texto del globo no es el único medio de saber algo crítico.
- Colores solo con tokens; respeta `prefers-reduced-motion` en la aparición del globo.
- Constantes con nombre para los textos y el ancho del globo (reglas E6 y F5).
- `userId` y datos siguen igual: ninguna consulta nueva.

## Archivos (previstos)

- `src/components/ui/popover.tsx` (shadcn: `npx shadcn@latest add popover`), `src/components/shared/info-tip.tsx` y su test.
- `src/modules/available-money/components/available-money-card.tsx` y `constants/estimate-note.ts`.
- `src/modules/transactions/components/transactions-summary.tsx` y `constants/transactions-summary.ts`.
- `src/modules/accounts/components/account-form-dialog.tsx`, `accounts-page.tsx`, `accounts-summary.tsx`, `account-card.tsx`.
- Hook y constante de ocultar saldo movidos a código compartido (`use-balance-visibility`, `balance-privacy`).
- `src/modules/shell/components/` (`top-bar.tsx`, `greeting.tsx`), `src/modules/shell/nav-items.ts` (etiqueta e icono) y `src/app/(app)/accounts/page.tsx` (`metadata`).

## Criterios de aceptación

- AC1: "Estimado" y las demás ayudas abren un globo flotante al clic y lo cierran con otro clic, clic fuera o Escape; no empujan el contenido ni se abren con hover.
- AC2: el globo se lee y no se sale de la pantalla a 360 px, en claro y oscuro.
- AC3: el ojo en Cuentas oculta y muestra todos los montos de la página y la preferencia se comparte con el dinero disponible.
- AC4: el destino del menú dice "Ahorros" (móvil y escritorio), conserva la ruta `/accounts` y se marca activo en ella; la página se titula "Ahorros".
- AC5: la página sigue mostrando cuentas y tarjetas sin cambios de comportamiento.
- AC6: la cabecera móvil dice "Hola" pequeño y el primer nombre; sin nombre dice solo "Hola"; enlaza a Inicio.
- AC7: no cambia ningún saldo, fórmula ni dato; sin migraciones ni librerías nuevas.
- AC8: `npm run lint`, `npm run test` y `npm run build` pasan; los tests existentes se actualizan solo donde cambia el texto visible.

## Tests requeridos

- `InfoTip`: abre y cierra con clic, con Escape y clic fuera; no abre con hover; `aria-expanded` correcto.
- Tarjeta de dinero disponible: "Estimado" abre el globo y no hay nota dentro de la tarjeta (se reemplazan los tests de la nota actual).
- Cuentas: el ojo oculta y muestra montos y comparte la preferencia; el menú dice "Ahorros" y se marca activo en `/accounts`.
- Cabecera: saludo con nombre, sin nombre y mientras carga.
- Verificación visual en 360, 768 y 1280 px (navegador, claro y oscuro).

## Pendiente (no implementar)

- Metas de ahorro simples y la franja de pestañas Cuentas | Metas (spec nueva).
- Mascota en la cabecera (spec 018c).

Esta spec no se implementa hasta que se apruebe.

## Notas de implementación

- `InfoTip` (`src/components/shared/info-tip.tsx`) sobre el `popover` de shadcn (Base UI): abre con clic, cierra con otro clic, clic fuera o Escape; no abre con hover. Probado a 360 px, también dentro de un diálogo (el globo queda encima y dentro de la pantalla).
- `FormField` ganó la prop `info` (globo junto a la etiqueta); el saldo inicial y "Incluir en dinero disponible" de Nueva cuenta la usan. Textos en `accounts/constants/account-form-texts.ts`.
- "Estimado" conserva su etiqueta y abre el globo; la nota "Los ajustes de saldo no se cuentan…" de Movimientos va en un icono junto a "Balance del período".
- `useBalanceVisibility` y las constantes pasaron a `src/hooks` y `src/lib/balance-privacy.ts`; el botón del ojo es `BalanceVisibilityToggle` (compartido). Cuentas oculta saldos, líquido, deuda, compras con tarjeta y saldo inicial.
- El destino "Cuentas" del menú ahora es "Ahorros" (icono de hucha, ruta `/accounts`). La franja Cuentas | Metas llega con la spec de Metas.
- Cabecera móvil: `Greeting` con `useUser()`; "Hola" pequeño y el primer nombre. La imagen de Yupi queda para 018c.

## Ajuste posterior (diciembre 2026)

La cabecera móvil lleva el cerdito 3D (`public/yupi-logo.png`) a la izquierda de "Hola, <nombre>". Los botones violeta "Nueva/o ..." llevan el brillo diagonal (`fx-shine`, spec 018c-3).

## Ajuste posterior 2 (diciembre 2026)

La cabecera móvil ya no lleva el cerdito: "Hola, <nombre>" va a la izquierda, las letras "Yupi!" (`YupiWordmark`, vectoriales) en el centro y los botones de tema y cuenta a la derecha. El ingreso y el registro muestran solo las letras a la izquierda, sin icono ni texto.
